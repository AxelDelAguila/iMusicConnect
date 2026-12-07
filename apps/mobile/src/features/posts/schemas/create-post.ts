import { z } from 'zod';

// Espejo de public.posts y del bucket post-media. Si cambias la DB, cambia esto.
export const POST_BODY_MAX = 2000;
// El título se guarda como primera línea del texto (posts no tiene columna de título)
export const POST_TITLE_MAX = 120;
export const POST_MESSAGE_MAX = POST_BODY_MAX - POST_TITLE_MAX - 1;
export const MAX_MEDIA = 10;
export const MAX_MEDIA_BYTES = 50 * 1024 * 1024;
export const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'] as const;

export type AllowedMime = (typeof ALLOWED_MIME)[number];

export const isAllowedMime = (mime?: string | null): mime is AllowedMime =>
  !!mime && (ALLOWED_MIME as readonly string[]).includes(mime);

// Motivo por el que un archivo no se puede publicar (null si es válido).
// Los archivos no válidos se quedan en el formulario marcados en rojo y bloquean «Publicar».
export function mediaProblem(asset: { mimeType: string; fileSize?: number }): string | null {
  if (!isAllowedMime(asset.mimeType)) {
    return 'Archivo no válido: solo se admiten imágenes JPG, PNG o WEBP y vídeos MP4';
  }
  if ((asset.fileSize ?? 0) > MAX_MEDIA_BYTES) return 'Archivo no válido: supera los 50 MB';
  return null;
}

export const mediaAssetSchema = z.object({
  uri: z.string().min(1),
  mimeType: z.string(),
  fileSize: z.number().optional(),
});

export const createPostSchema = z
  .object({
    title: z
      .string()
      .trim()
      .max(POST_TITLE_MAX, `Máximo ${POST_TITLE_MAX} caracteres`)
      .refine((t) => !t.includes('\n'), 'El título va en una sola línea'),
    body: z.string().trim().max(POST_MESSAGE_MAX, `Máximo ${POST_MESSAGE_MAX} caracteres`),
    media: z
      .array(mediaAssetSchema)
      .max(MAX_MEDIA, `Máximo ${MAX_MEDIA} archivos`)
      // PA Archivo no válido: no se publica y se muestra el motivo
      .superRefine((list, ctx) => {
        const problem = list.map(mediaProblem).find((p) => p !== null);
        if (problem) ctx.addIssue({ code: z.ZodIssueCode.custom, message: problem });
      }),
    eventId: z.string().uuid().nullable(),
  })
  .refine((d) => d.title.length > 0 || d.body.length > 0 || d.media.length > 0, {
    message: 'Escribe algo o añade una imagen',
    path: ['body'],
  });

export type MediaAsset = z.infer<typeof mediaAssetSchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
