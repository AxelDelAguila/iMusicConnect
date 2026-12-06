import { useQuery } from '@tanstack/react-query';

import { normalizeGenres, type MusicGenre } from '@/constants/music-genres';
import { supabase } from '@/lib/supabase';

import type { ProfileKind } from '../schemas/edit-profile';

export type EditableProfile = {
  kind: ProfileKind;
  id: string;
  name: string;
  avatarUrl: string | null;
  city: string;
  bio: string;
  // Solo artista
  genres: MusicGenre[];
  // Solo usuario: se muestra pero no se puede cambiar
  username: string | null;
};

type UserRow = { id: string; username: string; display_name: string | null; avatar_url: string | null };
type ArtistRow = {
  id: string;
  name: string;
  avatar_url: string | null;
  city: string | null;
  bio: string | null;
  genres: string[] | null;
};

async function getEditableProfile(kind: ProfileKind, id: string): Promise<EditableProfile> {
  if (kind === 'user') {
    const { data, error } = await supabase
      .from('users')
      .select('id, username, display_name, avatar_url')
      .eq('id', id)
      .single<UserRow>();
    if (error) throw error;
    return {
      kind,
      id: data.id,
      // Sin nombre visible se parte del username (≤ 30, cabe en el límite de 50)
      name: data.display_name?.trim() || data.username,
      avatarUrl: data.avatar_url,
      city: '',
      bio: '',
      genres: [],
      username: data.username,
    };
  }

  const { data, error } = await supabase
    .from('artist_profiles')
    .select('id, name, avatar_url, city, bio, genres')
    .eq('id', id)
    .single<ArtistRow>();
  if (error) throw error;
  return {
    kind,
    id: data.id,
    name: data.name,
    avatarUrl: data.avatar_url,
    city: data.city ?? '',
    bio: data.bio ?? '',
    // Solo los del catálogo y en su orden (así comparar cambios es estable)
    genres: normalizeGenres(data.genres ?? []) as MusicGenre[],
    username: null,
  };
}

export const editableProfileQueryKey = (kind: ProfileKind, id: string) => ['profile', 'editable', kind, id] as const;

export function useEditableProfile(kind: ProfileKind | undefined, id: string | undefined) {
  return useQuery({
    queryKey: editableProfileQueryKey(kind ?? 'user', id ?? ''),
    queryFn: () => getEditableProfile(kind!, id!),
    enabled: !!kind && !!id,
  });
}
