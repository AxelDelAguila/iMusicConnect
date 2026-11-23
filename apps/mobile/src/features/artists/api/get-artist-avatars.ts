import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

type Row = { id: string; avatar_url: string | null };

// Fotos de varios artistas de una vez (nearby_map_points no las devuelve).
export async function getArtistAvatars(ids: readonly string[]): Promise<Record<string, string | null>> {
  if (ids.length === 0) return {};

  const { data, error } = await supabase
    .from('artist_profiles')
    .select('id, avatar_url')
    .in('id', [...ids])
    .returns<Row[]>();

  if (error) throw error;
  return Object.fromEntries(data.map((row) => [row.id, row.avatar_url]));
}

export function useArtistAvatars(ids: readonly string[]) {
  const sorted = [...ids].sort();
  return useQuery({
    queryKey: ['artists', 'avatars', sorted],
    queryFn: () => getArtistAvatars(sorted),
    enabled: sorted.length > 0,
  });
}
