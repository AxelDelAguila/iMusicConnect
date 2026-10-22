import type { Coordinates } from '../features/discovery/types';

const EARTH_RADIUS_KM = 6371;
const KM_PER_DEGREE_LAT = 111.32;

const toRad = (degrees: number) => (degrees * Math.PI) / 180;

/** Distancia en km entre dos coordenadas (fórmula de haversine). */
export function distanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

/** Punto situado a `northKm` al norte y `eastKm` al este del origen. */
export function offsetByKm(origin: Coordinates, northKm: number, eastKm: number): Coordinates {
  return {
    latitude: origin.latitude + northKm / KM_PER_DEGREE_LAT,
    longitude:
      origin.longitude + eastKm / (KM_PER_DEGREE_LAT * Math.cos(toRad(origin.latitude))),
  };
}
