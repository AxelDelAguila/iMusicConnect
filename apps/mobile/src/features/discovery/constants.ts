import type { Coordinates, MapFilters } from './types';

// Valores de reserva si no hay GPS (permiso denegado o ubicación desactivada).
export const DEFAULT_CENTER: Coordinates = { latitude: 39.4699, longitude: -0.3763 }; // Valencia
export const DEFAULT_CITY = 'Valencia';
export const DEFAULT_RADIUS_KM = 25;
export const RADIUS_OPTIONS_KM = [10, 25, 50, 100];

export const DEFAULT_FILTERS: MapFilters = {
  radiusKm: DEFAULT_RADIUS_KM,
  dateFrom: null,
  dateTo: null,
  genres: [],
};

// Atajos de «Días» en los filtros: desde hoy hasta dentro de N días o meses
export const DAY_PRESETS = [
  { label: '7 días', days: 7 },
  { label: '14 días', days: 14 },
  { label: '1 mes', months: 1 },
  { label: '2 meses', months: 2 },
] as const;
