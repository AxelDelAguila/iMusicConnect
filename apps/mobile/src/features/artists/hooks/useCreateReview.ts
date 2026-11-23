import { useMutation, useQueryClient } from '@tanstack/react-query';

import { reviewSummaryStatusQueryKey } from '@/features/ai-summary/api/useReviewSummaryStatus';
import { eventReviewsQueryKey } from '@/features/reviews/api/event-reviews';
import { createEventReview } from '../services/reviewService';

type CreateReviewInput = {
  eventId: string;
  rating: number;
  comment: string;
  artistId?: string;
};

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ eventId, rating, comment, artistId }: CreateReviewInput) =>
      createEventReview(eventId, rating, comment, artistId),
    // La reseña nueva aparece en la lista y cuenta para el resumen de IA
    onSuccess: (_data, { eventId }) => {
      void queryClient.invalidateQueries({ queryKey: eventReviewsQueryKey(eventId) });
      void queryClient.invalidateQueries({ queryKey: reviewSummaryStatusQueryKey('event', eventId) });
    },
  });
}
