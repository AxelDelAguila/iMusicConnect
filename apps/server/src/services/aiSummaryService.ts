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
import sharedPkg, {
  type AIReviewSummary,
  type ReviewSummaryTargetType,
  type ReviewTargetType,
} from '@imusicconnect/shared';

// Valor runtime: los imports nombrados de valores fallan con shared en CommonJS
// (detecion de exports de cjs-module-lexer), por eso se toma del import por defecto.
const { MIN_VALID_REVIEWS_FOR_SUMMARY, ARTIST_SUMMARY_EVENT_LIMIT } = sharedPkg;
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
function lastReadySummaryQuery(
  targetType: ReviewSummaryTargetType,
  targetId: string,
): Record<string, string> {
  const baseSelect =
    'id,summary,highlights,areas_for_improvement,review_count,generated_at,status';
  const query: Record<string, string> = {
    target_type: `eq.${targetType}`,
    status: 'eq.ready',
    // source_event_ids solo existe en resúmenes de artista (migración nueva).
    select: targetType === 'artist' ? `${baseSelect},source_event_ids` : baseSelect,
    order: 'generated_at.desc',
    limit: '1',
  };

  if (targetType === 'artist') {
    query.artist_id = `eq.${targetId}`;
  } else {
    query[REVIEW_FK[targetType]] = `eq.${targetId}`;
  }
  return query;
}

/**
 * Últimos N eventos ya celebrados del artista, tanto los que organiza como
 * aquellos en los que actúa como invitado (event_artists).
 */
async function getArtistRecentEventIds(artistId: string): Promise<string[]> {
  const guestEvents = await sbGet<{ event_id: string }>('event_artists', {
    artist_profile_id: `eq.${artistId}`,
    select: 'event_id',
  });
  const guestIds = guestEvents.map((row) => row.event_id).filter(Boolean);
  const eventFilter = [
    `artist_profile_id.eq.${artistId}`,
    ...(guestIds.length ? [`id.in.(${guestIds.join(',')})`] : []),
  ].join(',');

  const events = await sbGet<{ id: string }>('events', {
    select: 'id',
    status: 'in.(scheduled,finished)',
    starts_at: `lt.${new Date().toISOString()}`,
    or: `(${eventFilter})`,
    order: 'starts_at.desc',
    limit: String(ARTIST_SUMMARY_EVENT_LIMIT),
  });
  return events.map((event) => event.id);
}

interface ReviewRow {
  comment: string | null;
  updated_at: string;
}

/**
 * Reseñas con comentario que alimentan el resumen. Para un artista son las
 * de sus últimos eventos; para el resto, las de su propia FK.
 */
async function fetchCommentReviews(
  targetType: ReviewSummaryTargetType,
  targetId: string,
  eventIds: string[],
): Promise<ReviewRow[]> {
  if (targetType === 'artist') {
    if (eventIds.length === 0) return [];
    return sbGet<ReviewRow>('reviews', {
      event_id: `in.(${eventIds.join(',')})`,
      select: 'comment,updated_at',
      and: '(comment.not.is.null,comment.neq.)',
      order: 'updated_at.desc',
      limit: String(MAX_REVIEWS_FETCHED),
    });
  }

  return sbGet<ReviewRow>('reviews', {
    [REVIEW_FK[targetType]]: `eq.${targetId}`,
    select: 'comment,updated_at',
    and: '(comment.not.is.null,comment.neq.)',
    order: 'updated_at.desc',
    limit: String(MAX_REVIEWS_FETCHED),
  });
}

function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((id) => set.has(id));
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
  targetType: ReviewSummaryTargetType,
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
  targetType: ReviewSummaryTargetType,
  targetId: string,
): Promise<AIReviewSummary> {
  assertValidTargetId(targetId);

  // 1. El objetivo debe existir
  if (targetType === 'artist') {
    const artists = await sbGet<{ id: string }>('artist_profiles', {
      id: `eq.${targetId}`,
      select: 'id',
      limit: '1',
    });
    if (artists.length === 0) {
      throw new AIError('TARGET_NOT_FOUND', 404, 'Objetivo no encontrado');
    }
  } else {
    const targets = await sbGet<{ id: string }>(TARGET_TABLES[targetType], {
      id: `eq.${targetId}`,
      select: 'id',
      limit: '1',
    });
    if (targets.length === 0) {
      throw new AIError('TARGET_NOT_FOUND', 404, 'Objetivo no encontrado');
    }
  }

  // Para un artista, la base son las reseñas de sus últimos eventos.
  const eventIds =
    targetType === 'artist' ? await getArtistRecentEventIds(targetId) : [];

  // 2 Reseñas con comentario (la IA resuelve texto, no números)
  const rows = await fetchCommentReviews(targetType, targetId, eventIds);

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
    const reviewsChanged =
      cached.review_count !== validReviews.length ||
      validReviews.some(
        (review) => new Date(review.updated_at) > new Date(cached.generated_at),
      );
    // La ventana de "últimos eventos" puede cambiar sin cambiar el nº de reseñas.
    const eventsChanged =
      targetType === 'artist' &&
      !sameIdSet(cached.source_event_ids ?? [], eventIds);

    // Si no han entrado/cambiado reseñas ni la ventana -> servimos caché
    if (!reviewsChanged && !eventsChanged) {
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
    ...(targetType === 'artist' ? { source_event_ids: eventIds } : {}),
  };

  const [saved] = cached
    ? await sbUpdate<AIReviewDbRow>('ai_review_summaries', cached.id, values)
    : await sbUpsert<AIReviewDbRow>(
        'ai_review_summaries',
        [
          targetType === 'artist'
            ? {
                artist_id: targetId,
                target_type: targetType,
                ...values,
              }
            : {
                [REVIEW_FK[targetType]]: targetId,
                target_type: targetType,
                ...values,
              },
        ],
        targetType === 'artist' ? 'artist_id' : 'event_id,album_id,track_id',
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
  targetType: ReviewSummaryTargetType,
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
  targetType: ReviewSummaryTargetType,
  targetId: string,
): Promise<number> {
  const eventIds =
    targetType === 'artist' ? await getArtistRecentEventIds(targetId) : [];
  const rows = await fetchCommentReviews(targetType, targetId, eventIds);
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
  source_event_ids?: string[] | null;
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
