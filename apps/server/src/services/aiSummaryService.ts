/**
 * Servicio de negocio del "Overview de IA" (Resumen de opiniones).
 *
 * Flujo de getReviewSummaryForTarget:
 *  1. Valida que el objetivo exista                     -> TARGET_NOT_FOUND
 *  2. Descarga reseñas con comentario y las modera      -> PA 1010
 *  3. 0 reseñas válidas   -> NO_REVIEWS (PA 1006)
 *     < MINIMO           -> INSUFFICIENT_REVIEWS (PA 1003)
 *  4. Si hay caché VIGENTE (ninguna reseña nueva/modificada desde
 *     generated_at) se devuelve sin llamar a la IA       -> PA 1008 (coste)
 *  5. Genera y ACTUALIZA la fila existente (o la crea si no hay).
 *     Así no se acumulan resúmenes duplicados aunque la constraint
 *     UNIQUE no deduplique columnas NULL.
 */
import sharedPkg, { type AIReviewSummary, type ReviewTargetType } from '@imusicconnect/shared';

// Valor runtime: los imports nombrados de valores fallan con shared en CommonJS
// (detecion de exports de cjs-module-lexer), por eso se toma del import por defecto.
const { MIN_VALID_REVIEWS_FOR_SUMMARY } = sharedPkg;
import { AIError } from '../lib/errors.js';
import { sbGet, sbUpsert, sbUpdate } from '../lib/supabase.js';
import { generateSummaryFromReviews } from './aiProvider.js';
import { moderateReviewText } from './moderation.js';

const TARGET_TABLES: Record<ReviewTargetType, 'events' | 'albums' | 'tracks'> = {
  event: 'events',
  album: 'albums',
  track: 'tracks',
};

/** Columna FK en la que se filtran las reseñas según el tipo de objetivo */
const REVIEW_FK: Record<ReviewTargetType, 'event_id' | 'album_id' | 'track_id'> = {
  event: 'event_id',
  album: 'album_id',
  track: 'track_id',
};

/** Cupo máximo de reseñas que descargamos para el prompt */
const MAX_REVIEWS_FETCHED = 200;

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function assertValidTargetId(targetId: string): void {
  if (!UUID_PATTERN.test(targetId)) {
    throw new AIError('TARGET_NOT_FOUND', 404, 'Objetivo no encontrado');
  }
}

/** Filtro común: el resumen más reciente ya listo de este objetivo. */
function lastReadySummaryQuery(targetType: ReviewTargetType, targetId: string) {
  return {
    target_type: `eq.${targetType}`,
    [REVIEW_FK[targetType]]: `eq.${targetId}`,
    status: 'eq.ready',
    select: 'id,summary,highlights,areas_for_improvement,review_count,generated_at,status',
    order: 'generated_at.desc',
    limit: '1',
  };
}

interface ValidReview {
  updated_at: string;
  moderated: { verdict: 'ok' | 'redact'; text: string };
}

/**
 * Resumen ya guardado (PA 1008). No llama a la IA: permite que la ficha
 * recupere el resumen al volver a entrar o al reiniciar la app.
 */
export async function getStoredReviewSummary(
  targetType: ReviewTargetType,
  targetId: string,
): Promise<AIReviewSummary | null> {
  assertValidTargetId(targetId);
  const [cached] = await sbGet<AIReviewDbRow>(
    'ai_review_summaries',
    lastReadySummaryQuery(targetType, targetId),
  );
  return cached ? toDTO(cached) : null;
}

export async function getReviewSummaryForTarget(
  targetType: ReviewTargetType,
  targetId: string,
): Promise<AIReviewSummary> {
  assertValidTargetId(targetId);

  // 1. El objetivo debe existir
  const targets = await sbGet<{ id: string }>(TARGET_TABLES[targetType], {
    id: `eq.${targetId}`,
    select: 'id',
    limit: '1',
  });
  if (targets.length === 0) {
    throw new AIError('TARGET_NOT_FOUND', 404, 'Objetivo no encontrado');
  }

  // 2 Reseñas con comentario (la IA resuelve texto, no números)
  const rows = await sbGet<{ comment: string | null; updated_at: string }>(
    'reviews',
    {
      [REVIEW_FK[targetType]]: `eq.${targetId}`,
      select: 'comment,updated_at',
      and: '(comment.not.is.null,comment.neq.)',
      order: 'updated_at.desc',
      limit: String(MAX_REVIEWS_FETCHED),
    },
  );

  // Moderación (PA 1010): las excluidas no cuentan ni alimentan el resumen
  const validReviews: ValidReview[] = [];
  for (const row of rows) {
    const moderated = moderateReviewText(row.comment ?? '');
    if (moderated.verdict !== 'exclude') {
      validReviews.push({
        updated_at: row.updated_at,
        moderated: { verdict: moderated.verdict, text: moderated.text },
      });
    }
  }

  if (validReviews.length === 0) {
    if (rows.length === 0) {
      // No hay reseñas en absoluto -> casilla de PA 1006
      throw new AIError('NO_REVIEWS', 404, 'Este objetivo no tiene reseñas');
    }
    // Había reseñas pero todas inapropiadas -> tratamos como insuficientes
    throw new AIError(
      'INSUFFICIENT_REVIEWS',
      409,
      'No hay suficientes opiniones para generar un resumen',
    );
  }
  if (validReviews.length < MIN_VALID_REVIEWS_FOR_SUMMARY) {
    throw new AIError(
      'INSUFFICIENT_REVIEWS',
      409,
      'No hay suficientes opiniones para generar un resumen',
    );
  }

  // 4. Caché: ¿hay resumen previo y no hay reseñas nuevas desde entonces?
  const [cached] = await sbGet<AIReviewDbRow>(
    'ai_review_summaries',
    lastReadySummaryQuery(targetType, targetId),
  );

  if (cached) {
    const isNewReviewSinceSummary =
      cached.review_count !== validReviews.length ||
      validReviews.some(
        (review) => new Date(review.updated_at) > new Date(cached.generated_at),
      );
    // Si no han entrado/previsiblemente cambiado reseñas -> servimos caché
    if (!isNewReviewSinceSummary) {
      return toDTO(cached);
    }
  }

  // 5. Generar y guardar. Si ya hay fila la actualizamos; si no, la creamos.
  const generated = await generateSummaryFromReviews({
    reviews: validReviews.map((review) => review.moderated.text),
  });
  const values = {
    summary: generated.summary,
    highlights: generated.highlights,
    areas_for_improvement: generated.areasForImprovement ?? [],
    review_count: validReviews.length,
    generated_at: new Date().toISOString(),
    status: 'ready',
  };

  const [saved] = cached
    ? await sbUpdate<AIReviewDbRow>('ai_review_summaries', cached.id, values)
    : await sbUpsert<AIReviewDbRow>(
        'ai_review_summaries',
        [
          {
            [REVIEW_FK[targetType]]: targetId,
            target_type: targetType,
            ...values,
          },
        ],
        'event_id,album_id,track_id',
      );

  if (!saved) {
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido guardar el resumen');
  }
  return toDTO(saved);
}

/**
 * PA 1006/1003: dato barato (sin IA) para que la ficha decida si el botón
 * se muestra, se deshabilita o se oculta.
 */
export async function getReviewSummaryStatus(
  targetType: ReviewTargetType,
  targetId: string,
) {
  assertValidTargetId(targetId);
  const validReviewCount = await countValidReviews(targetType, targetId);
  return {
    targetType,
    targetId,
    validReviewCount,
    canGenerate: validReviewCount >= MIN_VALID_REVIEWS_FOR_SUMMARY,
  };
}

async function countValidReviews(
  targetType: ReviewTargetType,
  targetId: string,
): Promise<number> {
  const rows = await sbGet<{ comment: string | null; updated_at: string }>(
    'reviews',
    {
      [REVIEW_FK[targetType]]: `eq.${targetId}`,
      select: 'comment,updated_at',
      and: '(comment.not.is.null,comment.neq.)',
      order: 'updated_at.desc',
      limit: String(MAX_REVIEWS_FETCHED),
    },
  );
  return rows.filter((row) => moderateReviewText(row.comment ?? '').verdict !== 'exclude')
    .length;
}

interface AIReviewDbRow {
  id: string;
  summary: string;
  highlights: string[] | string;
  areas_for_improvement: string[] | string | null;
  review_count: number;
  generated_at: string;
  status: 'ready' | 'failed';
}

function parseStringArray(raw: string[] | string | null): string[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function toDTO(row: AIReviewDbRow): AIReviewSummary {
  return {
    summary: row.summary,
    highlights: parseStringArray(row.highlights),
    areasForImprovement: parseStringArray(row.areas_for_improvement),
    generatedAt: row.generated_at,
    reviewCount: row.review_count,
  };
}
