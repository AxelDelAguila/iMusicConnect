import { z } from 'zod';

export const SONG_TITLE_MAX = 200;
export const SONG_DESCRIPTION_MAX = 500;
export const MAX_AUDIO_BYTES = 10 * 1024 * 1024;
export const MAX_AUDIO_DURATION = 30;

export const AUDIO_MIME_TYPES = [
    'audio/mpeg',
    'audio/mp4',
    'audio/x-m4a',
    'audio/wav',
    'audio/x-wav',
] as const;

export function isValidSpotifyUrl(value: string): boolean {
    try {
        const url = new URL(value);

        return (
            url.protocol === 'https:' &&
            url.host === 'open.spotify.com' &&
            url.username === '' &&
            url.password === '' &&
            /^\/track\/[a-zA-Z0-9]{22}\/?$/.test(url.pathname)
        );
    } catch {
        return false;
    }
}

export const songAudioSchema = z.object({
    uri: z.string().min(1),
    name: z.string().min(1),

    mimeType: z.enum(AUDIO_MIME_TYPES),

    fileSize: z.number()
        .int()
        .positive('El archivo de audio está vacío.')
        .max(MAX_AUDIO_BYTES, 'El archivo no puede superar los 10 MB.'),

    durationSeconds: z.number()
        .positive('El audio debe tener una duración válida.')
        .max(MAX_AUDIO_DURATION, 'El audio no puede superar los 30 segundos.'),
});

export const createSongSchema = z.object({
    title: z.string()
        .trim()
        .min(1, 'Introduce un título.')
        .max(SONG_TITLE_MAX, 'El título no puede superar los 200 caracteres.'),

    description: z.string()
        .trim()
        .max(
            SONG_DESCRIPTION_MAX,
            'La descripción no puede superar los 500 caracteres.'
        ),

    spotifyUrl: z.string()
        .trim()
        .refine(
            value => value === '' || isValidSpotifyUrl(value),
            'Introduce un enlace válido a una canción de Spotify.'
        ),

    audio: songAudioSchema.nullable().refine(
        value => value !== null,
        'Selecciona un archivo de audio.'
    ),
});

export type CreateSongFormInput = z.input<typeof createSongSchema>;
export type CreateSongInput = z.infer<typeof createSongSchema>;
