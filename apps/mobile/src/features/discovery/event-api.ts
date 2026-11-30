import type { EventStatus } from '@/features/events/types/event';

import { supabase } from '../../lib/supabase';
import type { ArtistType } from './types';

export interface EventInfo {
  id: string;
  title: string;
  description: string | null;
  venue_name: string | null;
  address: string | null;
  picture_url: string | null;
  starts_at: string;
  ends_at: string | null;
  ticket_url: string | null;
  artist_profile_id: string | null;
  venue_id: string | null;
  status: EventStatus;
  genres: string[];
  price: number | string | null; // numeric de Postgres; null en eventos antiguos sin precio
}

export interface EventArtist {
  id: string;
  name: string;
  type: ArtistType;
  avatar_url: string | null;
}

export interface EventDetail {
  event: EventInfo;
  artists: EventArtist[];
  venueName: string | null;
  address: string | null;
  city: string | null;
}

/** El evento no existe (borrado o enlace no válido). */
export class EventNotFoundError extends Error {
  constructor() {
    super('Evento no encontrado');
    this.name = 'EventNotFoundError';
  }
}

/** Ficha de un evento: datos, artistas que actúan y sala. */
export async function fetchEventDetail(eventId: string): Promise<EventDetail> {
  const [eventRes, guestsRes] = await Promise.all([
    supabase
      .from('events')
      .select(
        'id,title,description,venue_name,address,picture_url,starts_at,ends_at,ticket_url,artist_profile_id,venue_id,status,genres,price',
      )
      .eq('id', eventId)
      .maybeSingle(),
    supabase
      .from('event_artists')
      .select('artist_profile_id,position')
      .eq('event_id', eventId)
      .order('position', { ascending: true }),
  ]);
  if (eventRes.error) throw eventRes.error;
  if (!eventRes.data) throw new EventNotFoundError();
  if (guestsRes.error) throw guestsRes.error;

  // Los eventos antiguos pueden tener genres = null; la UI siempre trabaja con un array.
  const raw = eventRes.data as Omit<EventInfo, 'genres'> & { genres?: string[] | null };
  const event: EventInfo = { ...raw, genres: raw.genres ?? [] };

  // Primero quien organiza el evento y después los invitados, por orden de cartel.
  const artistIds = [
    ...new Set([
      ...(event.artist_profile_id ? [event.artist_profile_id] : []),
      ...(guestsRes.data ?? []).map((row) => row.artist_profile_id as string),
    ]),
  ];

  const [artistsRes, venueRes] = await Promise.all([
    artistIds.length > 0
      ? supabase.from('artist_profiles').select('id,name,type,avatar_url').in('id', artistIds)
      : Promise.resolve({ data: [] as EventArtist[], error: null }),
    event.venue_id
      ? supabase.from('venues').select('name,address,city').eq('id', event.venue_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
  ]);
  if (artistsRes.error) throw artistsRes.error;
  if (venueRes.error) throw venueRes.error;

  const byId = new Map((artistsRes.data ?? []).map((a) => [a.id as string, a as EventArtist]));
  const artists = artistIds.map((id) => byId.get(id)).filter((a): a is EventArtist => !!a);
  const venue = venueRes.data as { name: string | null; address: string | null; city: string | null } | null;

  return {
    event,
    artists,
    venueName: event.venue_name ?? venue?.name ?? null,
    address: event.address ?? venue?.address ?? null,
    city: venue?.city ?? null,
  };
}
