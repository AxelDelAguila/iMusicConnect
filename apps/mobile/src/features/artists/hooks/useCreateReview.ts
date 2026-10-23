
import { useMutation } from '@tanstack/react-query';

import { createEventReview } from '../services/reviewService';

type CreateReviewInput = {
  eventId: string;
  rating: number;
  comment: string;
};

export function useCreateReview() {
  return useMutation({
    mutationFn: ({ eventId, rating, comment }: CreateReviewInput) =>
      createEventReview(eventId, rating, comment),
  });
}
