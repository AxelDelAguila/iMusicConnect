// Géneros musicales (UT 976). Se guardan con su nombre ("Rock", "Hip hop") en la columna
// genres (lista de texto) de events. Con "Otro" se guarda lo que escribe el usuario.
export const GENRES = [
  { value: 'rock', label: 'Rock' },
  { value: 'pop', label: 'Pop' },
  { value: 'indie', label: 'Indie' },
  { value: 'flamenco', label: 'Flamenco' },
  { value: 'jazz', label: 'Jazz' },
  { value: 'blues', label: 'Blues' },
  { value: 'hip_hop', label: 'Hip hop' },
  { value: 'electronica', label: 'Electrónica' },
  { value: 'reggaeton', label: 'Reggaetón' },
  { value: 'clasica', label: 'Clásica' },
  { value: 'folk', label: 'Folk' },
  { value: 'metal', label: 'Metal' },
  { value: 'otro', label: 'Otro' },
] as const;

// La opción elegida en el formulario: 'rock', 'hip_hop', 'otro'...
export type Genre = (typeof GENRES)[number]['value'];

export const GENRE_VALUES = GENRES.map((g) => g.value) as [Genre, ...Genre[]];

// Texto que se guarda: el nombre de la lista o, con "Otro", lo que escribió el usuario
export function genreToSave(genre: Genre, otherText: string): string {
  if (genre === 'otro') return otherText.trim();
  return GENRES.find((g) => g.value === genre)!.label;
}
