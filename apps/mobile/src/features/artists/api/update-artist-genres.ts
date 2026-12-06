import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

// La escritura es directa: la política artist_profiles_update_admins de RLS
// ya permite el UPDATE solo a miembros owner/admin del artista.
export const artistGenresQueryKey = (artistId: string) => ['artists', artistId, 'genres'] as const;

export async function getArtistGenres(artistId: string): Promise<{ name: string; genres: string[] }> {
  const { data, error } = await supabase
    .from('artist_profiles')
    .select('name,genres')
    .eq('id', artistId)
    .single();

  if (error) throw error;
  return { name: data.name as string, genres: (data.genres as string[] | null) ?? [] };
}

export function useArtistGenres(artistId: string | undefined) {
  return useQuery({
    queryKey: artistGenresQueryKey(artistId ?? ''),
    queryFn: () => getArtistGenres(artistId!),
    enabled: !!artistId,
  });
}

export function useUpdateArtistGenres(artistId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (genres: string[]) => {
      const { error } = await supabase.from('artist_profiles').update({ genres }).eq('id', artistId);
      if (error) throw error;
    },
    onSuccess: () => {
      // El prefijo 'artists' cubre la ficha, los géneros y "mis artistas".
      queryClient.invalidateQueries({ queryKey: ['artists'] });
    },
  });
}
