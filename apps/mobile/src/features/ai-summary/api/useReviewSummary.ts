import { useQuery } from '@tanstack/react-query';
import type { AIReviewSummary, ReviewSummaryTargetType } from '@imusicconnect/shared';
import { ApiError, getReviewSummary } from './reviewSummaryApi';

export const reviewSummaryQueryKey = (
  targetType: ReviewSummaryTargetType,
  targetId: string,
) => ['review-summary', targetType, targetId] as const;

/**
 * Resumen guardado en el servidor. No llama a la IA: permite que la tarjeta
 * reaparezca al volver a la ficha o al reiniciar la app.
 * Un 404 ("aún no hay resumen") se trata como dato vacío, no como error.
 */
export function useReviewSummary(
  targetType: ReviewSummaryTargetType,
  targetId: string,
) {
  return useQuery<AIReviewSummary | null>({
    queryKey: reviewSummaryQueryKey(targetType, targetId),
    queryFn: async () => {
      try {
        return await getReviewSummary(targetType, targetId);
      } catch (error) {
        if (
          error instanceof ApiError &&
          (error.code === 'SUMMARY_NOT_FOUND' || error.code === 'NO_REVIEWS')
        ) {
          return null;
        }
        throw error;
      }
    },
    retry: (failureCount, error) => {
      if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
        return false;
      }
      return failureCount < 1;
    },
  });
}
