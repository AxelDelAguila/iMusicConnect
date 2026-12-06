import { useQuery } from '@tanstack/react-query';
import type {
  AIReviewSummaryStatusDTO,
  ReviewSummaryTargetType,
} from '@imusicconnect/shared';
import { getReviewSummaryStatus } from './reviewSummaryApi';

/**
 * Estado barato (sin IA) que decide la UI del botón "Resumen de opiniones":
 * - validReviewCount === 0        -> PA 1006: tarjeta oculta
 * - validReviewCount < mínimo     -> PA 1003: botón deshabilitado
 * - canGenerate                   -> botón activo
 */
export const reviewSummaryStatusQueryKey = (
  targetType: ReviewSummaryTargetType,
  targetId: string,
) => ['review-summary-status', targetType, targetId] as const;

export function useReviewSummaryStatus(
  targetType: ReviewSummaryTargetType,
  targetId: string,
) {
  return useQuery<AIReviewSummaryStatusDTO>({
    queryKey: reviewSummaryStatusQueryKey(targetType, targetId),
    queryFn: () => getReviewSummaryStatus(targetType, targetId),
  });
}
