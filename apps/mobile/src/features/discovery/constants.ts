import type { Coordinates, MapFilters } from './types';

// Valores de reserva si no hay GPS (permiso denegado o ubicación desactivada).
export const DEFAULT_CENTER: Coordinates = { latitude: 39.4699, longitude: -0.3763 }; // Valencia
export const DEFAULT_CITY = 'Valencia';
export const DEFAULT_RADIUS_KM = 25;
export const RADIUS_OPTIONS_KM = [5, 10, 25, 50, 100];

export const DEFAULT_FILTERS: MapFilters = {
  artistType: 'all',
  radiusKm: DEFAULT_RADIUS_KM,
  genres: [],
  dateFrom: null,
  dateTo: null,
};

export const ARTIST_TYPE_OPTIONS = [
  { value: 'all', label: 'Todos' },
  { value: 'band', label: 'Bandas' },
  { value: 'solo', label: 'Solistas' },
] as const;

// Atajos de «Días» en los filtros: desde hoy hasta dentro de N días o meses
export const DAY_PRESETS = [
  { label: '1 día', days: 0 }, // solo hoy
  { label: '7 días', days: 7 },
  { label: '14 días', days: 14 },
  { label: '1 mes', months: 1 },
] as const;

// Colores de los pines y de sus miniaturas en las fichas.
export const PIN_COLORS = {
  artist: '#2D9CFF', // azul brillante del artista
  artistIcon: '#FFFFFF', // nota musical blanca
  event: '#A56CFF', // morado brillante del evento
} as const;
