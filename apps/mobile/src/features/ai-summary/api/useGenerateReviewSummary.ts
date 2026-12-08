import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ReviewSummaryTargetType } from '@imusicconnect/shared';
import { generateReviewSummary } from './reviewSummaryApi';
import { reviewSummaryQueryKey } from './useReviewSummary';
import { reviewSummaryStatusQueryKey } from './useReviewSummaryStatus';

/**
 * Generación/petición del resumen (POST). Al usuario lo lanzamos el botón
 * "Generar resumen con IA", con lo cual el estado "isPending" es el spinner.
 * Al terminar guardamos el resultado en la query del resumen para que la
 * tarjeta siga visible al navegar, y refrescamos el estado barato.
 */
export function useGenerateReviewSummary(
  targetType: ReviewSummaryTargetType,
  targetId: string,
) {
  const client = useQueryClient();
  return useMutation({
    mutationKey: reviewSummaryQueryKey(targetType, targetId),
    mutationFn: () => generateReviewSummary(targetType, targetId),
    retry: 0, // por defecto las mutaciones ya no reintentan; aquí lo dejamos explícito
    onSuccess: (summary) => {
      client.setQueryData(reviewSummaryQueryKey(targetType, targetId), summary);
      void client.invalidateQueries({
        queryKey: reviewSummaryStatusQueryKey(targetType, targetId),
      });
    },
  });
}
