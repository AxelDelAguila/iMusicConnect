import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { Post } from '../types/post';

const MAX_POSTS = 30;

// Publicación con su autor para el feed: un artista o una sala
export type FeedPost = Post & {
  artist_profiles: { name: string; avatar_url: string | null } | null;
  venues: { name: string; avatar_url: string | null; city: string | null } | null;
};

// Últimas publicaciones de artistas y salas. Con artistIds, solo las de esos artistas
// (pestaña «Siguiendo»: las salas aún no se pueden seguir).
export async function getFeedPosts(artistIds: readonly string[] | null): Promise<FeedPost[]> {
  let query = supabase
    .from('posts')
    .select('*, artist_profiles(name, avatar_url), venues(name, avatar_url, city)')
    .order('created_at', { ascending: false })
    .limit(MAX_POSTS);
  if (artistIds) query = query.in('artist_profile_id', [...artistIds]);

  const { data, error } = await query.returns<FeedPost[]>();
  if (error) throw error;
  return data;
}

// null = todos los artistas («Para ti»). Una lista vacía no consulta: no sigue a nadie.
export function useFeedPosts(artistIds: readonly string[] | null) {
  const key = artistIds ? [...artistIds].sort() : 'all';
  return useQuery({
    queryKey: ['posts', 'feed', key],
    queryFn: () => getFeedPosts(artistIds),
    enabled: artistIds === null || artistIds.length > 0,
  });
}
