import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { Post } from '../types/post';
import { removePostMedia } from './upload-post-media';

// Borra la publicación (el RLS posts_delete solo deja al autor o a los gestores del artista/sala)
// y después sus imágenes. Si el RLS no deja borrar, Supabase no da error: devuelve 0 filas.
export async function deletePost(post: Pick<Post, 'id' | 'media_paths'>): Promise<void> {
  const { data, error } = await supabase.from('posts').delete().eq('id', post.id).select('id');

  if (error) throw error;
  if (!data?.length) throw new Error('No tienes permiso para borrar esta publicación.');

  // Best-effort: si falla, quedan huérfanos pero la publicación ya no se ve
  try {
    await removePostMedia(post.media_paths);
  } catch (cleanupError) {
    console.warn('No se han podido borrar las imágenes de la publicación:', cleanupError);
  }
}

export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deletePost,
    retry: false,
    // Recarga todas las listas de publicaciones (perfil del artista y feeds de Conocer)
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['posts'] }),
  });
}
