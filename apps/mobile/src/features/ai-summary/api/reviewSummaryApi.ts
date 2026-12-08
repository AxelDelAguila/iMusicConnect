/**
 * Primer cliente HTTP de la app hacia el Express local. Para todas las
 * demás features del server se puede reusar este módulo o clonar este
 * patrón que además adjunta el JWT de la sesión de Supabase.
 */
import {
  AIReviewSummary,
  AIReviewSummaryErrorCode,
  AIReviewSummaryStatusDTO,
  ReviewSummaryTargetType,
} from '@imusicconnect/shared';
import { SERVER_URL } from '@/config/env';
import { supabase } from '@/lib/supabase';

export class ApiError extends Error {
  constructor(
    public code: AIReviewSummaryErrorCode,
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function getAuthHeaders(): Promise<HeadersInit> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (session?.access_token) {
    headers.Authorization = `Bearer ${session.access_token}`;
  }
  return headers;
}

async function request<T>(
  method: string,
  path: string,
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${SERVER_URL}${path}`, {
      method,
      headers: await getAuthHeaders(),
    });
  } catch {
    // Red caída / server apagado -> mismo tratamiento que la PA 1007
    throw new ApiError('AI_UNAVAILABLE', 0, 'No se ha podido generar el resumen, inténtalo más tarde');
  }

  const body: unknown = await response.json().catch(() => []);

  if (!response.ok) {
    const error = (body as { error?: { code?: string; message?: string } }).error;
    throw new ApiError(
      (error?.code as AIReviewSummaryErrorCode) ?? 'AI_UNAVAILABLE',
      response.status,
      error?.message ?? 'Error inesperado',
    );
  }

  return body as T;
}

export function getReviewSummaryStatus(
  targetType: ReviewSummaryTargetType,
  targetId: string,
): Promise<AIReviewSummaryStatusDTO> {
  return request<AIReviewSummaryStatusDTO>(
    'GET',
    `/api/review-summary/status/${targetType}/${targetId}`,
  );
}

/** Resumen ya guardado en el servidor (no dispara la IA). 404 = aún no existe. */
export function getReviewSummary(
  targetType: ReviewSummaryTargetType,
  targetId: string,
): Promise<AIReviewSummary> {
  return request<AIReviewSummary>(
    'GET',
    `/api/review-summary/${targetType}/${targetId}`,
  );
}

export function generateReviewSummary(
  targetType: ReviewSummaryTargetType,
  targetId: string,
): Promise<AIReviewSummary> {
  return request<AIReviewSummary>(
    'POST',
    `/api/review-summary/${targetType}/${targetId}`,
  );
}
