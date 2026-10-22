import type { Coordinates, MapPoint } from './types';

// Valores de reserva si no hay GPS (permiso denegado o ubicación desactivada).
export const DEFAULT_CENTER: Coordinates = { latitude: 39.4699, longitude: -0.3763 }; // Valencia
export const DEFAULT_CITY = 'Valencia';
export const DEFAULT_RADIUS_KM = 25;
export const RADIUS_OPTIONS_KM = [5, 10, 25, 50, 100];

// DATOS DE PRUEBA con coordenadas FIJAS, como los guardará Supabase más adelante.
// Solo hay artistas en Valencia, Madrid y Barcelona: en cualquier otro sitio el mapa
// sale vacío, igual que pasará con la base de datos real hasta que haya más artistas.
export const MOCK_POINTS: MapPoint[] = [
  // Valencia y alrededores
  { id: 'a1', kind: 'artist', name: 'Los Desiertos', subtitle: 'Rock · Valencia', latitude: 39.4785, longitude: -0.3705 },
  { id: 'a2', kind: 'artist', name: 'La Casa de Cristal', subtitle: 'Indie · Valencia', latitude: 39.4592, longitude: -0.3921 },
  { id: 'a3', kind: 'artist', name: 'Mir de Nubes', subtitle: 'Folk · Paterna', latitude: 39.503, longitude: -0.4414 },
  { id: 'a4', kind: 'artist', name: 'Sombra Lunar', subtitle: 'Pop · Alboraya', latitude: 39.4975, longitude: -0.35 },
  { id: 'a5', kind: 'artist', name: 'El Último Verano', subtitle: 'Rock · Valencia', latitude: 39.4468, longitude: -0.356 },
  { id: 'e1', kind: 'event', name: 'Los Desiertos en Sala Mutant', subtitle: '12 Oct · Valencia', latitude: 39.4712, longitude: -0.382 },
  { id: 'e2', kind: 'event', name: 'La Casa de Cristal en Loco Club', subtitle: '18 Oct · Valencia', latitude: 39.4655, longitude: -0.364 },
  { id: 'e3', kind: 'event', name: 'Mir de Nubes en 16 Toneladas', subtitle: '25 Oct · Valencia', latitude: 39.474, longitude: -0.399 },
  { id: 'e4', kind: 'event', name: 'Sombra Lunar en Wah Wah', subtitle: '31 Oct · Valencia', latitude: 39.463, longitude: -0.37 },
  { id: 'e5', kind: 'event', name: 'Concierto en Torrent', subtitle: '5 Nov · Torrent', latitude: 39.437, longitude: -0.4655 },
  { id: 'e6', kind: 'event', name: 'Festival en Sagunto', subtitle: '14 Nov · Sagunto', latitude: 39.68, longitude: -0.278 },
  // Madrid
  { id: 'a6', kind: 'artist', name: 'Neón Callejero', subtitle: 'Indie · Madrid', latitude: 40.4235, longitude: -3.7125 },
  { id: 'a7', kind: 'artist', name: 'Los Faroles', subtitle: 'Rock · Madrid', latitude: 40.4093, longitude: -3.6919 },
  { id: 'e7', kind: 'event', name: 'Neón Callejero en Sala El Sol', subtitle: '20 Oct · Madrid', latitude: 40.4169, longitude: -3.7035 },
  // Barcelona
  { id: 'a8', kind: 'artist', name: 'Marea Baja', subtitle: 'Pop · Barcelona', latitude: 41.3951, longitude: 2.1734 },
  { id: 'a9', kind: 'artist', name: 'Cinta Rota', subtitle: 'Electrónica · Barcelona', latitude: 41.3809, longitude: 2.1228 },
  { id: 'e8', kind: 'event', name: 'Marea Baja en Razzmatazz', subtitle: '22 Oct · Barcelona', latitude: 41.3986, longitude: 2.1914 },
];
