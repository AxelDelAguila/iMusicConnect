import { useMutation } from '@tanstack/react-query';
import type { ReviewTargetType } from '@imusicconnect/shared';
import { generateReviewSummary } from './reviewSummaryApi';

/**
 * Generación/petición del resumen (POST). Al usuario lo lanzamos el botón
 * "Resumen de opiniones", con lo cual el estado "isPending" es el spinner.
 * La caché del server (PA 1008) ya evita coste de tokens al repedir.
 */
export const reviewSummaryQueryKey = (
  targetType: ReviewTargetType,
  targetId: string,
) => ['review-summary', targetType, targetId] as const;

export function useGenerateReviewSummary(
  targetType: ReviewTargetType,
  targetId: string,
) {
  return useMutation({
    mutationKey: reviewSummaryQueryKey(targetType, targetId),
    mutationFn: () => generateReviewSummary(targetType, targetId),
    retry: 0, // por defecto las mutaciones ya no reintentan; aquí lo dejamos explícito
  });
}
