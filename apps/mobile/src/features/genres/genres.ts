// Géneros musicales. Los `value` son los que se guardan en events.genres y tienen que coincidir
// con la lista del CHECK events_genres_valid (migración 20261122120000_music_genres.sql).
// Ese CHECK no admite texto libre, por eso no hay opción «Otro».
export const GENRES = [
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

export type Genre = (typeof GENRES)[number]['value'];

export const GENRE_VALUES = GENRES.map((g) => g.value) as [Genre, ...Genre[]];

// Nombre para mostrar. Eventos antiguos pueden tener otro texto: se muestra tal cual.
export function genreLabel(value: string): string {
  return GENRES.find((g) => g.value === value.toLowerCase())?.label ?? value;
}
