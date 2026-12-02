import { supabase } from '../../lib/supabase';
import type { ArtistType } from './types';

export interface ArtistProfile {
  id: string;
  name: string;
  type: ArtistType;
  bio: string | null;
  avatar_url: string | null;
  city: string | null;
  country: string | null;
  formed_year: number | null;
  is_verified: boolean;
  is_available_for_booking: boolean;
  genres: string[];
}

export interface ArtistEvent {
  id: string;
  title: string;
  venue_name: string | null;
  starts_at: string;
}

export interface ArtistAlbum {
  id: string;
  title: string;
  type: 'album' | 'ep';
  release_date: string | null;
  cover_url: string | null;
}

export interface ArtistReview {
  id: string;
  userId: string;
  rating: number;
  comment: string | null;
  created_at: string;
  authorName: string;
}

export interface ArtistDetail {
  profile: ArtistProfile;
  ratingAverage: number | null;
  ratingCount: number;
  reviews: ArtistReview[];
  albums: ArtistAlbum[];
  events: ArtistEvent[]; // Próximos, del más cercano al más lejano
  pastEvents: ArtistEvent[]; // Pasados, del más reciente al más antiguo (sin cancelados)
}

const MAX_EVENTS = 5;
const MAX_PAST_EVENTS = 10;
const MAX_ALBUMS = 5;
const MAX_REVIEWS_SHOWN = 5;

/** Ficha de un artista: perfil, valoraciones, música publicada y próximos conciertos. */
export async function fetchArtistDetail(artistId: string): Promise<ArtistDetail> {
  // Eventos donde actúa como organizador o como artista invitado (event_artists).
  const guestEvents = await supabase
    .from('event_artists')
    .select('event_id')
    .eq('artist_profile_id', artistId);
  if (guestEvents.error) throw guestEvents.error;
  const guestIds = (guestEvents.data ?? []).map((row) => row.event_id as string);
  const eventFilter = [`artist_profile_id.eq.${artistId}`, ...(guestIds.length ? [`id.in.(${guestIds.join(',')})`] : [])].join(',');

  const now = new Date().toISOString();

  const [profile, reviews, albums, events, pastEvents] = await Promise.all([
    supabase
      .from('artist_profiles')
      .select('id,name,type,bio,avatar_url,city,country,formed_year,is_verified,is_available_for_booking,genres')
      .eq('id', artistId)
      .single(),
    supabase
      .from('reviews')
      .select('id,user_id,rating,comment,created_at')
      .eq('artist_profile_id', artistId)
      .order('created_at', { ascending: false })
      .limit(200),
    supabase
      .from('albums')
      .select('id,title,type,release_date,cover_url')
      .eq('artist_profile_id', artistId)
      .order('release_date', { ascending: false })
      .limit(MAX_ALBUMS),
    supabase
      .from('events')
      .select('id,title,venue_name,starts_at')
      .eq('status', 'scheduled')
      .gte('starts_at', now)
      .or(eventFilter)
      .order('starts_at', { ascending: true })
      .limit(MAX_EVENTS),
    // Pasados: los que siguen como 'scheduled' (nadie los cerró) y los 'finished'; nunca los cancelados
    supabase
      .from('events')
      .select('id,title,venue_name,starts_at')
      .in('status', ['scheduled', 'finished'])
      .lt('starts_at', now)
      .or(eventFilter)
      .order('starts_at', { ascending: false })
      .limit(MAX_PAST_EVENTS),
  ]);

  if (profile.error) throw profile.error;
  if (reviews.error) throw reviews.error;
  if (albums.error) throw albums.error;
  if (events.error) throw events.error;
  if (pastEvents.error) throw pastEvents.error;

  const reviewRows = reviews.data ?? [];
  const shown = reviewRows.slice(0, MAX_REVIEWS_SHOWN);

  // Nombres de quienes escribieron las reseñas visibles (consulta aparte, sin depender de relaciones).
  const names = new Map<string, string>();
  const userIds = [...new Set(shown.map((r) => r.user_id as string))];
  if (userIds.length > 0) {
    const users = await supabase.from('users').select('id,display_name,username').in('id', userIds);
    for (const u of users.data ?? []) {
      names.set(u.id as string, (u.display_name ?? u.username ?? 'Usuario') as string);
    }
  }

  const ratingCount = reviewRows.length;
  const ratingAverage =
    ratingCount > 0
      ? reviewRows.reduce((sum, r) => sum + (r.rating as number), 0) / ratingCount
      : null;

  return {
    profile: profile.data as ArtistProfile,
    ratingAverage,
    ratingCount,
    reviews: shown.map((r) => ({
      id: r.id as string,
      userId: r.user_id as string,
      rating: r.rating as number,
      comment: (r.comment ?? null) as string | null,
      created_at: r.created_at as string,
      authorName: names.get(r.user_id as string) ?? 'Usuario',
    })),
    albums: (albums.data ?? []) as ArtistAlbum[],
    events: (events.data ?? []) as ArtistEvent[],
    pastEvents: (pastEvents.data ?? []) as ArtistEvent[],
  };
}
