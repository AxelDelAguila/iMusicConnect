import { supabase } from '../../lib/supabase';
import type { ArtistType, ArtistTypeFilter, Coordinates, MapPoint } from './types';

// Fila que devuelve la función SQL public.nearby_map_points
// (ver supabase/migrations/20261122120000_music_genres.sql).
interface NearbyRow {
  id: string;
  kind: 'artist' | 'event';
  name: string;
  artist_type: ArtistType | null;
  city: string | null;
  venue: string | null;
  starts_at: string | null;
  latitude: number;
  longitude: number;
  distance_km: number;
  genres: string[] | null;
}

const ARTIST_TYPE_LABEL = { solo: 'Solista', band: 'Banda' } as const;

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  } catch {
    return iso.slice(0, 10);
  }
}

function toMapPoint(row: NearbyRow): MapPoint {
  const subtitle =
    row.kind === 'artist'
      ? [row.artist_type ? ARTIST_TYPE_LABEL[row.artist_type] : null, row.city]
      : [row.starts_at ? formatDate(row.starts_at) : null, row.venue ?? row.city];

  return {
    id: `${row.kind}-${row.id}`,
    entityId: row.id,
    kind: row.kind,
    name: row.name,
    subtitle: subtitle.filter(Boolean).join(' · '),
    latitude: row.latitude,
    longitude: row.longitude,
    distanceKm: row.distance_km,
    genres: row.genres ?? [],
    startsAt: row.starts_at,
  };
}

/** Artistas y eventos próximos dentro de `radiusKm` del centro, filtrados en la base de datos. */
export async function fetchNearbyMapPoints(
  center: Coordinates,
  radiusKm: number,
  artistType: ArtistTypeFilter = 'all',
  query = '',
  genres: string[] = [],
): Promise<MapPoint[]> {
  const { data, error } = await supabase.rpc('nearby_map_points', {
    p_lat: center.latitude,
    p_lng: center.longitude,
    p_radius_km: radiusKm,
    p_artist_type: artistType === 'all' ? null : artistType,
    // La RPC escapa los comodines ella misma; aquí solo se normaliza el texto vacío.
    p_query: query.trim() || null,
    p_genres: genres.length ? genres : null,
  });
  if (error) throw error;
  return ((data ?? []) as NearbyRow[]).map(toMapPoint);
}
