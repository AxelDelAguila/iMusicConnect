import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export interface EventReview {
  id: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string | null;
  createdAt: string;
}

const MAX_EVENT_REVIEWS = 50;

/** Reseñas de un evento, de la más reciente a la más antigua, con el nombre de quien la escribió. */
export async function fetchEventReviews(eventId: string): Promise<EventReview[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('id,user_id,rating,comment,created_at')
    .eq('event_id', eventId)
    .order('created_at', { ascending: false })
    .limit(MAX_EVENT_REVIEWS);
  if (error) throw error;
  const rows = data ?? [];

  // Nombres de los autores (consulta aparte, sin depender de relaciones), igual que en artist-api
  const names = new Map<string, string>();
  const userIds = [...new Set(rows.map((r) => r.user_id as string))];
  if (userIds.length > 0) {
    const users = await supabase.from('users').select('id,display_name,username').in('id', userIds);
    for (const u of users.data ?? []) {
      names.set(u.id as string, (u.display_name ?? u.username ?? 'Usuario') as string);
    }
  }

  return rows.map((r) => ({
    id: r.id as string,
    userId: r.user_id as string,
    authorName: names.get(r.user_id as string) ?? 'Usuario',
    rating: r.rating as number,
    comment: (r.comment ?? null) as string | null,
    createdAt: r.created_at as string,
  }));
}

export const eventReviewsQueryKey = (eventId: string) => ['event-reviews', eventId] as const;

export function useEventReviews(eventId: string) {
  return useQuery({
    queryKey: eventReviewsQueryKey(eventId),
    queryFn: () => fetchEventReviews(eventId),
  });
}
