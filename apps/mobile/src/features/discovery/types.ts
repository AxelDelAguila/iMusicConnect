export type MapPointKind = 'artist' | 'event';
export type ArtistType = 'solo' | 'band';
export type ArtistTypeFilter = 'all' | ArtistType;

export interface MapPoint {
  /** Clave única en el mapa: `${kind}-${entityId}`. */
  id: string;
  /** Id real en la tabla de Supabase (artist_profiles o events). */
  entityId: string;
  kind: MapPointKind;
  name: string;
  /** Tipo y ciudad (artistas) o fecha y sala (eventos). */
  subtitle: string;
  latitude: number;
  longitude: number;
  /** Distancia en km desde el centro de la búsqueda. */
  distanceKm: number;
  /** Etiquetas de género musical de la artista o del evento. */
  genres: string[];
  /** Inicio del evento (ISO). null en artistas. */
  startsAt: string | null;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapFilters {
  artistType: ArtistTypeFilter;
  radiusKm: number;
  /** Varios géneros = OR (basta con que uno coincida). */
  genres: string[];
  /** Primer día del rango (medianoche local). null = cualquier fecha. */
  dateFrom: Date | null;
  /** Último día del rango, incluido. null = solo el día de `dateFrom`. */
  dateTo: Date | null;
}
