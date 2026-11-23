import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { Post } from '../types/post';
import { postsQueryKey } from './create-post';

const MAX_POSTS = 20;

// Publicaciones de un artista, de la más reciente a la más antigua (posts_select es público).
export async function getArtistPosts(artistId: string): Promise<Post[]> {
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('artist_profile_id', artistId)
    .order('created_at', { ascending: false })
    .limit(MAX_POSTS)
    .returns<Post[]>();

  if (error) throw error;
  return data;
}

// Misma clave que invalida useCreatePost: al publicar, el perfil se actualiza solo
export function useArtistPosts(artistId: string | undefined) {
  return useQuery({
    queryKey: postsQueryKey(artistId ?? ''),
    queryFn: () => getArtistPosts(artistId!),
    enabled: !!artistId,
  });
}
