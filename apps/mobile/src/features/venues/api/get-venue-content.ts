import { useQuery } from '@tanstack/react-query';

import type { ReviewItem } from '@/features/artists/components/ArtistReviews';
import type { Post } from '@/features/posts/types/post';
import { supabase } from '@/lib/supabase';

const MAX_POSTS = 20;
const MAX_REVIEWS = 50;

export type VenueSummary = { id: string; name: string; avatar_url: string | null; city: string | null };

// Nombre, foto y ciudad de la sala (autor de sus publicaciones). null = no existe o enlace no válido
export async function getVenue(venueId: string): Promise<VenueSummary | null> {
  const { data, error } = await supabase
    .from('venues')
    .select('id, name, avatar_url, city')
    .eq('id', venueId)
    .maybeSingle<VenueSummary>();
  if (error) throw error;
  return data;
}

export function useVenue(venueId: string | undefined) {
  return useQuery({
    queryKey: ['venues', venueId],
    queryFn: () => getVenue(venueId!),
    enabled: !!venueId,
  });
}

// Publicaciones puestas por la sala, de la más reciente a la más antigua (posts_select es público)
export async function getVenuePosts(venueId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('venue_id', venueId)
    .order('created_at', { ascending: false })
    .limit(MAX_POSTS)
    .returns<Post[]>();
  if (error) throw error;
  return data;
}

// Bajo ['posts', …]: crear o borrar una publicación ya invalida ['posts'] y recarga esta lista
export function useVenuePosts(venueId: string | undefined) {
  return useQuery({
    queryKey: ['posts', 'venue', venueId],
    queryFn: () => getVenuePosts(venueId!),
    enabled: !!venueId,
  });
}

// Valoraciones recibidas por la sala: las reseñas de los eventos celebrados en ella
// (la tabla reviews no tiene sala propia). Cada una indica de qué evento es.
export async function getVenueReviews(venueId: string): Promise<ReviewItem[]> {
  const events = await supabase.from('events').select('id, title').eq('venue_id', venueId);
  if (events.error) throw events.error;
  const titles = new Map((events.data ?? []).map((e) => [e.id as string, e.title as string]));
  if (titles.size === 0) return [];

  const { data, error } = await supabase
    .from('reviews')
    .select('id,user_id,rating,comment,event_id')
    .in('event_id', [...titles.keys()])
    .order('created_at', { ascending: false })
    .limit(MAX_REVIEWS);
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
    context: titles.get(r.event_id as string) ?? null,
  }));
}

export function useVenueReviews(venueId: string | undefined) {
  return useQuery({
    queryKey: ['venue-reviews', venueId],
    queryFn: () => getVenueReviews(venueId!),
    enabled: !!venueId,
  });
}
