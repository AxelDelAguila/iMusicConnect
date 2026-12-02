// Catálogo de géneros musicales. Los `value` deben coincidir con la lista permitida
// por los CHECK de la migración 20261122120000_music_genres.sql.
export const MUSIC_GENRES = [
  { value: 'rock', label: 'Rock' },
  { value: 'pop', label: 'Pop' },
  { value: 'indie', label: 'Indie' },
  { value: 'electronica', label: 'Electrónica' },
  { value: 'hip-hop', label: 'Hip hop' },
  { value: 'reggaeton', label: 'Reguetón' },
  { value: 'flamenco', label: 'Flamenco' },
  { value: 'jazz', label: 'Jazz' },
  { value: 'soul', label: 'Soul' },
  { value: 'funk', label: 'Funk' },
  { value: 'metal', label: 'Metal' },
  { value: 'punk', label: 'Punk' },
  { value: 'folk', label: 'Folk' },
  { value: 'clasica', label: 'Clásica' },
  { value: 'rnb', label: 'R&B' },
  { value: 'country', label: 'Country' },
] as const;

export type MusicGenre = (typeof MUSIC_GENRES)[number]['value'];

/** Tupla para z.enum() y para el CHECK de la base de datos. */
export const GENRE_VALUES = MUSIC_GENRES.map((genre) => genre.value) as [MusicGenre, ...MusicGenre[]];

export const MAX_GENRES = 8;

export function genreLabel(value: string): string {
  return MUSIC_GENRES.find((genre) => genre.value === value)?.label ?? value;
}

export function genreLabels(values: string[]): string[] {
  return values.map(genreLabel);
}

/** Evita duplicados y respeta el orden del catálogo. */
export function normalizeGenres(values: string[]): string[] {
  const unique = new Set(values);
  return MUSIC_GENRES.map((genre) => genre.value).filter((value) => unique.has(value));
}
