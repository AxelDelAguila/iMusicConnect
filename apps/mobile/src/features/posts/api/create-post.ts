import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { CreatePostInput } from '../schemas/create-post';
import type { Post, PostAuthor } from '../types/post';
import { removePostMedia, uploadPostMedia } from './upload-post-media';

export type CreatePostParams = { author: Pick<PostAuthor, 'type' | 'id'>; input: CreatePostInput };

// Título y mensaje en un solo texto: el título es la primera línea (ver splitPostBody)
function toPostBody({ title, body }: CreatePostInput): string | null {
  const text = [title, body].filter((part) => part.length > 0).join('\n');
  return text.length > 0 ? text : null;
}

// 1) sube media  2) inserta post  → si 2 falla, limpia lo subido en 1.
// author_user_id lo rellena la DB (default auth.uid()) y el RLS lo verifica.
export async function createPost({ author, input }: CreatePostParams): Promise<Post> {
  // Las imágenes van en la carpeta del autor (id del artista o de la sala)
  const paths = await uploadPostMedia(author.id, input.media);

  const { data, error } = await supabase
    .from('posts')
    .insert({
      // Un solo autor: el artista o la sala
      artist_profile_id: author.type === 'artist' ? author.id : null,
      venue_id: author.type === 'venue' ? author.id : null,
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
    // Recarga todas las listas de publicaciones (perfil del artista y Conocer → «Para ti»)
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
}
