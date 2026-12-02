import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '../../../lib/supabase';
import type { Song } from '../types/song';
import { removeSongAudio } from './upload-song-audio';

const PUBLIC_PREFIX = '/storage/v1/object/public/track-audio/';

// audio_url guarda la URL pública: de ahí sale la ruta {artistId}/{uuid}.ext del bucket
function audioPathFromUrl(audioUrl: string): string | null {
  const index = audioUrl.indexOf(PUBLIC_PREFIX);
  if (index === -1) return null;
  return decodeURIComponent(audioUrl.slice(index + PUBLIC_PREFIX.length).split('?')[0]);
}

// Borra el fragmento (RLS tracks_snippet_delete: owner/admin del artista) y luego su audio.
// Si el RLS no deja borrar, Supabase no da error: devuelve 0 filas.
export async function deleteSong(song: Pick<Song, 'id' | 'audio_url'>): Promise<void> {
  const { data, error } = await supabase
    .from('tracks')
    .delete()
    .eq('id', song.id)
    .eq('is_snippet', true)
    .select('id');

  if (error) throw error;
  if (!data?.length) throw new Error('No tienes permiso para borrar este fragmento.');

  const path = audioPathFromUrl(song.audio_url);
  if (!path) return;
  try {
    await removeSongAudio(path);
  } catch (cleanupError) {
    console.warn('No se ha podido borrar el audio del fragmento:', cleanupError);
  }
}

export function useDeleteSong(artistId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteSong,
    retry: false,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['songs', artistId] }),
  });
}
