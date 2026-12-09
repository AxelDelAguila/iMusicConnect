/**
 * Adapter del proveedor de IA.
 * El resto del server no sabe qué proveedor hay detrás, solo llama a
 * generateSummaryFromReviews. Hoy usamos NVIDIA NIM (API compatible con
 * OpenAI), así que cambiar de modelo es solo cambiar AI_MODEL en el .env.
 *
 * Variables de entorno (apps/server/.env):
 *   AI_PROVIDER      -> "nvidia" (por defecto)
 *   AI_MODEL         -> por defecto "nvidia/nemotron-3.5-bolt-e4b"
 *   NVIDIA_API_KEY   -> obligatoria (nvapi-...)
 *   NVIDIA_BASE_URL  -> por defecto https://integrate.api.nvidia.com/v1
 */
import { AIError } from '../lib/errors.js';
import type { AIReviewSummary } from '@imusicconnect/shared';

export type AIProviderKind = 'nvidia';

const AI_PROVIDER: AIProviderKind =
  (process.env.AI_PROVIDER as AIProviderKind) ?? 'nvidia';
const NVIDIA_BASE_URL =
  process.env.NVIDIA_BASE_URL ?? 'https://integrate.api.nvidia.com/v1';
const NVIDIA_API_KEY = process.env.NVIDIA_API_KEY ?? '';
const AI_MODEL = process.env.AI_MODEL ?? 'nvidia/nemotron-3.5-bolt-e4b';

const MAX_REVIEWS_IN_PROMPT = 60;

export type ProviderOutput = Omit<AIReviewSummary, 'generatedAt' | 'reviewCount'>;

export interface GenerateSummaryInput {
  reviews: string[];
}

export const SYSTEM_PROMPT = [
  'Eres un asistente que resume opiniones sobre propuestas culturales (eventos, álbumes o canciones).',
  'Recibes una lista de reseñas escritas por usuarios y debes devolver EXCLUSIVAMENTE un objeto JSON, sin texto adicional, con estas claves:',
  '- "summary": string. Resumen neutro y objetivo de 2 a 4 frases con las ideas principales en español.',
  '- "highlights": string[]. De 2 a 4 puntos fuertes mencionados con frecuencia.',
  '- "areasForImprovement": string[]. De 0 a 3 críticas recurrentes; omitir si no hay.',
  'Reglas estrictas:',
  '1. Resume SOLO lo que digan las reseñas; no inventes ni añadas conocimiento externo.',
  '2. NO reproduzcas insultos, ataques personales ni datos personales (correos, teléfonos, redes, nombres de personas de las reseñas).',
  '3. No menciones reseñas concretas ni identifiques autores; habla en términos agregados.',
  '4. Devuelve solo el JSON, bien formado.',
].join('\n');

function buildUserPrompt(reviews: string[]): string {
  const listed = reviews
    .slice(0, MAX_REVIEWS_IN_PROMPT)
    .map((text, index) => `${index + 1}. ${text}`)
    .join('\n');
  return `Reseñas a resumir (${reviews.length}):\n${listed}`;
}

// ---------------------------------------------------------------------------
// Proveedor NVIDIA NIM (endpoint compatible con OpenAI)
// Modelo por defecto: nemotron-3.5-bolt-e4b (~7 s por resumen). z-ai/glm-5.3-flash
// tardaba ~3 min en el free tier y la app parecía colgada; los modelos de
// razonamiento (p. ej. nemotron-3.5-lightning) gastan los tokens pensando y no
// devuelven el JSON.
// ---------------------------------------------------------------------------

async function withNvidia(input: GenerateSummaryInput): Promise<ProviderOutput> {
  if (!NVIDIA_API_KEY) {
    console.warn('[ai-provider] Falta NVIDIA_API_KEY en el .env del server');
    throw new AIError(
      'AI_UNAVAILABLE',
      503,
      'No se ha podido generar el resumen, inténtalo más tarde',
    );
  }

  let response: Response;
  try {
    response = await fetch(`${NVIDIA_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${NVIDIA_API_KEY}`,
      },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.2,
        max_tokens: 1024,
        // Si el modelo razona, que lo haga poco: para resumir no hace falta.
        reasoning_effort: 'low',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(input.reviews) },
        ],
      }),
      // Con el modelo por defecto tarda segundos; si pasa de 60 s es que NIM está
      // saturado y es mejor mostrar el error que dejar la app cargando.
      signal: AbortSignal.timeout(60_000),
    });
  } catch {
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido generar el resumen, inténtalo más tarde');
  }

  if (!response.ok) {
    // 401/403 -> key inválida; 429 -> límite del free tier. No exponemos detalles al cliente.
    console.error(`[ai-provider] NVIDIA respondió ${response.status}`);
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido generar el resumen, inténtalo más tarde');
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content ?? '';
  return parseProviderJson(content);
}

/**
 * Algunos modelos contestan con ```json ... ``` o con texto alrededor.
 * Recortamos las vallas y, si hace falta, del primer "{" al último "}".
 */
function extractJson(content: string): string {
  const withoutFences = content
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  const start = withoutFences.indexOf('{');
  const end = withoutFences.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) return withoutFences;
  return withoutFences.slice(start, end + 1);
}

function toStringArray(raw: unknown, max: number): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .map((item) => item.trim())
    .slice(0, max);
}

function parseProviderJson(content: string): ProviderOutput {
  let parsed: ProviderOutput;
  try {
    parsed = JSON.parse(extractJson(content)) as ProviderOutput;
  } catch {
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido generar el resumen, inténtalo más tarde');
  }
  if (typeof parsed.summary !== 'string' || !parsed.summary.trim()) {
    throw new AIError('AI_UNAVAILABLE', 503, 'Respuesta de IA con formato inesperado');
  }
  return {
    summary: parsed.summary.trim(),
    highlights: toStringArray(parsed.highlights, 4),
    areasForImprovement: toStringArray(parsed.areasForImprovement, 3),
  };
}

// ---------------------------------------------------------------------------
// Punto de entrada único: el resto del server no sabe qué proveedor hay
// ---------------------------------------------------------------------------

export async function generateSummaryFromReviews(
  input: GenerateSummaryInput,
): Promise<ProviderOutput> {
  switch (AI_PROVIDER) {
    case 'nvidia':
      return withNvidia(input);
    default:
      throw new AIError('AI_UNAVAILABLE', 503, 'Proveedor de IA no configurado');
  }
}
