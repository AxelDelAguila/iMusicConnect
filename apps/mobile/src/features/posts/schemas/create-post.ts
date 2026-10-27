import { z } from 'zod';

// Espejo de public.posts y del bucket post-media. Si cambias la DB, cambia esto.
export const POST_BODY_MAX = 2000;
export const MAX_MEDIA = 10;
export const MAX_MEDIA_BYTES = 50 * 1024 * 1024;
export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'] as const;

export type AllowedMime = (typeof ALLOWED_MIME)[number];

export const isAllowedMime = (mime?: string | null): mime is AllowedMime =>
  !!mime && (ALLOWED_MIME as readonly string[]).includes(mime);

export const mediaAssetSchema = z.object({
  uri: z.string().min(1),
  mimeType: z.enum(ALLOWED_MIME),
  fileSize: z.number().max(MAX_MEDIA_BYTES, 'Algún archivo supera los 50 MB').optional(),
});

export const createPostSchema = z
  .object({
    body: z.string().trim().max(POST_BODY_MAX, `Máximo ${POST_BODY_MAX} caracteres`),
    media: z.array(mediaAssetSchema).max(MAX_MEDIA, `Máximo ${MAX_MEDIA} archivos`),
    eventId: z.string().uuid().nullable(),
  })
  .refine((d) => d.body.length > 0 || d.media.length > 0, {
    message: 'Escribe algo o añade un archivo',
    path: ['body'],
  });

export type MediaAsset = z.infer<typeof mediaAssetSchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
