import { randomUUID } from 'expo-crypto';

import { supabase } from '@/lib/supabase';

import type { AvatarAsset, AvatarMime, ProfileKind } from '../schemas/edit-profile';

const BUCKET = 'avatars';

const EXT: Record<AvatarMime, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// Ruta {user|artist}/{id}/{uuid}.ext → la política de Storage (can_manage_avatar) valida
// el tipo y el id. Devuelve la URL pública, que es lo que se guarda en avatar_url.
export async function uploadAvatar(kind: ProfileKind, id: string, asset: AvatarAsset): Promise<string> {
  const path = `${kind}/${id}/${randomUUID()}.${EXT[asset.mimeType]}`;
  const body = await (await fetch(asset.uri)).arrayBuffer();

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, body, { contentType: asset.mimeType, upsert: false });
  if (error) throw error;

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

// Ruta dentro del bucket a partir de la URL pública; null si la foto no es de este bucket
// (p. ej. avatares antiguos o de datos de prueba con otra URL).
function pathFromPublicUrl(url: string): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = url.indexOf(marker);
  return index === -1 ? null : decodeURIComponent(url.slice(index + marker.length).split('?')[0]);
}

// Best-effort: si falla, queda un archivo huérfano pero no bloquea al usuario.
export async function removeAvatar(url: string | null | undefined): Promise<void> {
  const path = url ? pathFromPublicUrl(url) : null;
  if (!path) return;
  await supabase.storage.from(BUCKET).remove([path]);
}
