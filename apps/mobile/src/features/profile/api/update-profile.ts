import { normalizeGenres } from '@/constants/music-genres';
import { supabase } from '@/lib/supabase';

import type { EditProfileValues, ProfileKind } from '../schemas/edit-profile';

type Patch = EditProfileValues & {
  // undefined = no se cambia la foto
  avatarUrl?: string;
};

// UPDATE directo: RLS (users_update_own / artist_profiles_update_admins) decide quién puede.
// Si RLS no deja, PostgREST no da error sino 0 filas: se convierte en error de permisos.
export async function updateProfile(kind: ProfileKind, id: string, patch: Patch): Promise<void> {
  const avatar = patch.avatarUrl !== undefined ? { avatar_url: patch.avatarUrl } : {};

  const query =
    kind === 'user'
      ? supabase.from('users').update({ display_name: patch.name, ...avatar })
      : supabase.from('artist_profiles').update({
          name: patch.name,
          city: patch.city || null,
          bio: patch.bio || null,
          genres: normalizeGenres(patch.genres),
          ...avatar,
        });

  const { data, error } = await query.eq('id', id).select('id');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw { code: '42501', message: 'No tienes permiso para editar este perfil.' };
  }
}
