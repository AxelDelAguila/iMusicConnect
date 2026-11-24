import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { CreatePostInput } from '../schemas/create-post';
import type { Post } from '../types/post';
import { removePostMedia, uploadPostMedia } from './upload-post-media';

export type CreatePostParams = { artistId: string; input: CreatePostInput };

// Título y mensaje en un solo texto: el título es la primera línea (ver splitPostBody)
function toPostBody({ title, body }: CreatePostInput): string | null {
  const text = [title, body].filter((part) => part.length > 0).join('\n');
  return text.length > 0 ? text : null;
}

// 1) sube media  2) inserta post  → si 2 falla, limpia lo subido en 1.
// author_user_id lo rellena la DB (default auth.uid()) y el RLS lo verifica.
export async function createPost({ artistId, input }: CreatePostParams): Promise<Post> {
  const paths = await uploadPostMedia(artistId, input.media);

  const { data, error } = await supabase
    .from('posts')
    .insert({
      artist_profile_id: artistId,
      body: toPostBody(input),
      media_paths: paths,
      event_id: input.eventId,
    })
    .select()
    .single<Post>();

  if (error) {
    await removePostMedia(paths);
    throw error;
  }
  return data;
}

export const postsQueryKey = (artistId: string) => ['posts', artistId] as const;

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPost,
    onSuccess: (_post, { artistId }) =>
      queryClient.invalidateQueries({ queryKey: postsQueryKey(artistId) }),
  });
}
