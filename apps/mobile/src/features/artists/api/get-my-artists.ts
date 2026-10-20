import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type MyArtist = {
  id: string;
  name: string;
  type: 'solo' | 'band';
  role: 'owner' | 'admin' | 'member';
};

type Row = {
  role: MyArtist['role'];
  artist_profiles: { id: string; name: string; type: MyArtist['type'] } | null;
};

// Perfiles de artista donde el usuario es miembro activo.
export async function getMyArtists(userId: string): Promise<MyArtist[]> {
  const { data, error } = await supabase
    .from('band_members')
    .select('role, artist_profiles(id, name, type)')
    .eq('user_id', userId)
    .is('left_at', null)
    .returns<Row[]>();

  if (error) throw error;

  return data
    .filter((r) => r.artist_profiles)
    .map((r) => ({ ...r.artist_profiles!, role: r.role }));
}

export const myArtistsQueryKey = (userId: string) => ['artists', 'mine', userId] as const;

export function useMyArtists(userId: string | undefined) {
  return useQuery({
    queryKey: myArtistsQueryKey(userId ?? ''),
    queryFn: () => getMyArtists(userId!),
    enabled: !!userId,
  });
}
