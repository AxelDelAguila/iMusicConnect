export type MapPointKind = 'artist' | 'event';

export interface MapPoint {
  id: string;
  kind: MapPointKind;
  name: string;
  /** Género (artistas) o sala (eventos). */
  subtitle: string;
  latitude: number;
  longitude: number;
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}
