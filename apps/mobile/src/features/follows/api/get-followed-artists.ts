import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export interface FollowedArtist {
  id: string;
  name: string;
  avatar_url: string | null;
}

// Los ids vienen de los metadatos de la cuenta: descartamos los que no son UUID,
// porque un solo id mal formado haría fallar toda la consulta
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Perfiles de las artistas seguidas, por nombre (PA Ver las artistas seguidas).
// Los perfiles eliminados no vuelven en la consulta, así que desaparecen de la lista
// (PA Artista seguida que deja de estar disponible).
export async function getFollowedArtists(artistIds: string[]): Promise<FollowedArtist[]> {
  const ids = artistIds.filter((id) => UUID_PATTERN.test(id));
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('artist_profiles')
    .select('id,name,avatar_url')
    .in('id', ids)
    .order('name', { ascending: true })
    .returns<FollowedArtist[]>();
  if (error) throw error;
  return data;
}

export function useFollowedArtists(artistIds: string[]) {
  return useQuery({
    // Se vuelve a pedir cuando cambia la lista de seguidas
    queryKey: ['follows', 'artists', [...artistIds].sort()],
    queryFn: () => getFollowedArtists(artistIds),
    // Mientras se recarga se sigue mostrando la lista anterior, sin parpadeos
    placeholderData: keepPreviousData,
  });
}
