import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export interface FollowedArtist {
  id: string;
  name: string;
  type: 'solo' | 'band';
  city: string | null;
  nextEvent: { title: string; venueName: string | null; startsAt: string } | null;
}

interface ProfileRow {
  id: string;
  name: string;
  type: 'solo' | 'band';
  city: string | null;
}

interface EventRow {
  artist_profile_id: string;
  title: string;
  venue_name: string | null;
  starts_at: string;
}

// Los ids vienen de los metadatos de la cuenta: descartamos los que no son UUID,
// porque un solo id mal formado haría fallar toda la consulta
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Perfiles de las artistas seguidas y su próximo evento (PA Ver las artistas seguidas).
// Los perfiles eliminados no vuelven en la consulta, así que desaparecen de la lista
// (PA Artista seguida que deja de estar disponible).
export async function getFollowedArtists(artistIds: string[]): Promise<FollowedArtist[]> {
  const ids = artistIds.filter((id) => UUID_PATTERN.test(id));
  if (ids.length === 0) {
    return [];
  }

  const [profiles, events] = await Promise.all([
    supabase.from('artist_profiles').select('id,name,type,city').in('id', ids).returns<ProfileRow[]>(),
    supabase
      .from('events')
      .select('artist_profile_id,title,venue_name,starts_at')
      .in('artist_profile_id', ids)
      .eq('status', 'scheduled')
      .gte('starts_at', new Date().toISOString())
      .order('starts_at', { ascending: true })
      .returns<EventRow[]>(),
  ]);
  if (profiles.error) throw profiles.error;
  if (events.error) throw events.error;

  // Los eventos vienen ordenados por fecha: el primero de cada artista es el próximo
  const nextEventByArtist = new Map<string, EventRow>();
  for (const event of events.data ?? []) {
    if (!nextEventByArtist.has(event.artist_profile_id)) {
      nextEventByArtist.set(event.artist_profile_id, event);
    }
  }

  return (profiles.data ?? []).map((profile) => {
    const next = nextEventByArtist.get(profile.id);
    return {
      ...profile,
      nextEvent: next ? { title: next.title, venueName: next.venue_name, startsAt: next.starts_at } : null,
    };
  });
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
