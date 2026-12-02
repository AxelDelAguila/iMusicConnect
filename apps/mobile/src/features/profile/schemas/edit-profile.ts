import { z } from 'zod';

import { GENRE_VALUES, MAX_GENRES } from '@/constants/music-genres';

// Mismos límites que la BD (migración 20261202140000_edit_profile.sql):
// nombre 1–50 sin los espacios de los extremos, bio ≤ 160. La ciudad del artista
// sigue en 100 (varchar(100) de artist_profiles).
export const NAME_MAX = 50;
export const BIO_MAX = 160;
export const CITY_MAX = 100;

// Bucket avatars: 5 MB y JPG/PNG/WEBP
export const AVATAR_MAX_BYTES = 5 * 1024 * 1024;
export const AVATAR_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type AvatarMime = (typeof AVATAR_MIMES)[number];

export function isAvatarMime(mime: string | null | undefined): mime is AvatarMime {
  return !!mime && (AVATAR_MIMES as readonly string[]).includes(mime);
}

// Foto elegida en el móvil, aún sin subir
export type AvatarAsset = { uri: string; mimeType: AvatarMime; fileSize?: number };

// Qué perfil se edita: el usuario propio o un artista del que es owner/admin
export type ProfileKind = 'user' | 'artist';

export const editProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'El nombre es obligatorio')
    .max(NAME_MAX, `Máximo ${NAME_MAX} caracteres`),
  // Solo artista; en el usuario van vacíos y no se guardan
  city: z.string().trim().max(CITY_MAX, `Máximo ${CITY_MAX} caracteres`),
  bio: z.string().trim().max(BIO_MAX, `Máximo ${BIO_MAX} caracteres`),
  // Solo artista: géneros del catálogo (mismo CHECK que artist_profiles_genres_valid)
  genres: z.array(z.enum(GENRE_VALUES)).max(MAX_GENRES, `Máximo ${MAX_GENRES} géneros`),
});

export type EditProfileValues = z.infer<typeof editProfileSchema>;
