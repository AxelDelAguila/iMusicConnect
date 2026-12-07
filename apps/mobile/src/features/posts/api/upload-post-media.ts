import { randomUUID } from 'expo-crypto';

import { supabase } from '@/lib/supabase';

import type { AllowedMime, MediaAsset } from '../schemas/create-post';

const BUCKET = 'post-media';

const EXT: Record<AllowedMime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
};

// Ruta {authorId}/{uuid}.ext (id del artista o de la sala) → la política de Storage valida
// el primer segmento.
async function uploadOne(authorId: string, asset: MediaAsset): Promise<string> {
  // Solo llegan archivos válidos: el formulario no deja publicar con uno que no lo sea
  const path = `${authorId}/${randomUUID()}.${EXT[asset.mimeType as AllowedMime]}`;
  const body = await (await fetch(asset.uri)).arrayBuffer();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, body, { contentType: asset.mimeType, upsert: false });

  if (error) throw error;
  return path;
}

export async function removePostMedia(paths: string[]): Promise<void> {
  if (paths.length === 0) return;
  // Best-effort: si falla, quedan huérfanos pero no bloquea al usuario.
  await supabase.storage.from(BUCKET).remove(paths);
}

// Sube todo en paralelo; si alguno falla, borra los que sí se subieron.
export async function uploadPostMedia(authorId: string, media: MediaAsset[]): Promise<string[]> {
  const results = await Promise.allSettled(media.map((m) => uploadOne(authorId, m)));

  const uploaded = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
  const failed = results.find((r): r is PromiseRejectedResult => r.status === 'rejected');

  if (failed) {
    await removePostMedia(uploaded);
    throw failed.reason;
  }
  return uploaded;
}

export function getPostMediaUrl(path: string): string {
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}
