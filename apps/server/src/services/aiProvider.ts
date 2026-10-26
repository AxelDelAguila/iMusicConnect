/**
 * Adapter del proveedor para las indicaciones del usuario
 * El resto del server no sabe qué proveedor hay detrás, solo llama a
 * generateSummaryFromReviews. Hoy implementamos 'mock'; cuando uséis Ollama
 * solo cambiáis AI_PROVIDER=ollama en el .env sin tocar más código.
 *
 * Variables de entorno (apps/server/.env):
 *   AI_PROVIDER      -> "mock" (por defecto) | "ollama"
 *   AI_MODEL         -> (solo ollama) por defecto "llama3.2"
 *   OLLAMA_BASE_URL  -> (solo ollama) por defecto http://localhost:11434/v1
 */
import { AIError } from '../lib/errors.js';
import type { AIReviewSummary } from '@imusicconnect/shared';

export type AIProviderKind = 'mock' | 'ollama';

const AI_PROVIDER: AIProviderKind =
  (process.env.AI_PROVIDER as AIProviderKind) ?? 'mock';
const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434/v1';
const AI_MODEL = process.env.AI_MODEL ?? 'llama3.2';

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
// Proveedor MOCK: placeholder temporal mientras no hay modelo conectado.
// Devuelve siempre el mismo resumen para poder probar la app y la UI.
// ---------------------------------------------------------------------------

function mockSummary(): ProviderOutput {
  return {
    summary:
      'Las opiniones del evento destacan la buena organización y un ambiente agradable. Varios asistentes elogiaron la selección musical, mientras que otros mencionaron las largas filas en el acceso como punto a mejorar.',
    highlights: ['Buena organización', 'Fantástico ambiente', 'Buena selección musical'],
    areasForImprovement: ['Filas largas a la entrada'],
  };
}

// ---------------------------------------------------------------------------
// Proveedor ollama (endpoint compatible con OpenAI, sin clave API)
// ---------------------------------------------------------------------------

async function withOllama(input: GenerateSummaryInput): Promise<ProviderOutput> {
  let response: Response;
  try {
    response = await fetch(`${OLLAMA_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: AI_MODEL,
        temperature: 0.3,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: buildUserPrompt(input.reviews) },
        ],
      }),
      signal: AbortSignal.timeout(120_000), // Ollama puede ir lento en equipos modestos
    });
  } catch {
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido generar el resumen, inténtalo más tarde');
  }

  if (!response.ok) {
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido generar el resumen, inténtalo más tarde');
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content ?? '';
  return parseProviderJson(content);
}

function parseProviderJson(content: string): ProviderOutput {
  let parsed: ProviderOutput;
  try {
    parsed = JSON.parse(content) as ProviderOutput;
  } catch {
    throw new AIError('AI_UNAVAILABLE', 503, 'No se ha podido generar el resumen, inténtalo más tarde');
  }
  if (typeof parsed.summary !== 'string' || !parsed.summary.trim()) {
    throw new AIError('AI_UNAVAILABLE', 503, 'Respuesta de IA con formato inesperado');
  }
  return {
    summary: parsed.summary.trim(),
    highlights: Array.isArray(parsed.highlights) ? parsed.highlights.slice(0, 4) : [],
    areasForImprovement: Array.isArray(parsed.areasForImprovement)
      ? parsed.areasForImprovement.slice(0, 3)
      : [],
  };
}

// ---------------------------------------------------------------------------
// Punto de entrada único: el resto del server no sabe qué proveedor hay
// ---------------------------------------------------------------------------

export async function generateSummaryFromReviews(
  input: GenerateSummaryInput,
): Promise<ProviderOutput> {
  switch (AI_PROVIDER) {
    case 'ollama':
      return withOllama(input);
    case 'mock':
    default:
      return mockSummary();
  }
}
