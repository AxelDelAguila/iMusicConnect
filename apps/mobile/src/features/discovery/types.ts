export type MapPointKind = 'artist' | 'event';
export type ArtistType = 'solo' | 'band';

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
  /** Inicio del evento (ISO). null en artistas. */
  startsAt: string | null;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface MapFilters {
  radiusKm: number;
  /** Primer día del rango (medianoche local). null = cualquier fecha. */
  dateFrom: Date | null;
  /** Último día del rango, incluido. null = solo el día de `dateFrom`. */
  dateTo: Date | null;
  /** Géneros elegidos (nombres de la lista de la app, p. ej. "Hip hop"). Vacío = todos. */
  genres: string[];
}
