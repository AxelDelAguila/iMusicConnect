import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { Organizer } from '../types/event';

const MANAGER_ROLES = ['owner', 'admin'];

type ArtistRow = { artist_profiles: { id: string; name: string } | null };
type VenueRow = { venues: { id: string; name: string } | null };

// Artistas y salas donde el usuario puede crear eventos (owner/admin),
// mismo criterio que can_manage_event() en la DB.
export async function getMyOrganizers(userId: string): Promise<Organizer[]> {
  const [artists, venues] = await Promise.all([
    supabase
      .from('band_members')
      .select('artist_profiles(id, name)')
      .eq('user_id', userId)
      .in('role', MANAGER_ROLES)
      .is('left_at', null)
      .returns<ArtistRow[]>(),
    supabase
      .from('venue_members')
      .select('venues(id, name)')
      .eq('user_id', userId)
      .in('role', MANAGER_ROLES)
      .returns<VenueRow[]>(),
  ]);

  if (artists.error) throw artists.error;
  if (venues.error) throw venues.error;

  return [
    ...artists.data.flatMap((r): Organizer[] =>
      r.artist_profiles ? [{ type: 'artist', ...r.artist_profiles }] : [],
    ),
    ...venues.data.flatMap((r): Organizer[] => (r.venues ? [{ type: 'venue', ...r.venues }] : [])),
  ];
}

export function useMyOrganizers(userId: string | undefined) {
  return useQuery({
    queryKey: ['events', 'organizers', userId],
    queryFn: () => getMyOrganizers(userId!),
    enabled: !!userId,
  });
}
