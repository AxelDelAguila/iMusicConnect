import type { MyArtist } from '@/features/artists/api/get-my-artists';
import type { Organizer } from '@/features/events/types/event';
import type { PostAuthor } from '@/features/posts/types/post';

export type UserRole = 'USUARIO' | 'ARTISTA' | 'SALA';

export type Memberships = {
  // Artistas de los que es miembro activo (owner, admin o member)
  artists: readonly MyArtist[];
  // Artistas y salas que gestiona (owner o admin)
  organizers: readonly Organizer[];
};

export type Permissions = {
  role: UserRole;
  canCreatePost: boolean;
  canCreateEvent: boolean;
  canCreateSong: boolean;
};

// Mismo criterio que el RLS de Supabase:
// - posts_insert: miembro (owner, admin o member) del artista, o gestor (owner o admin) de la sala
// - events_insert: can_manage_event() → owner o admin del artista o de la sala
// - tracks_write_admins: owner o admin del artista → puede publicar canciones

export function permissionsFrom({ artists, organizers }: Memberships): Permissions {
  const canCreatePost = postAuthorsFrom({ artists, organizers }).length > 0;
  const canCreateEvent = organizers.length > 0;
  const canCreateSong = artists.some(
    (artist) => artist.role === 'owner' || artist.role === 'admin'
  );

  const role: UserRole = canCreatePost
    ? 'ARTISTA'
    : organizers.some((o) => o.type === 'venue')
      ? 'SALA'
      : 'USUARIO';

  return { role, canCreatePost, canCreateEvent, canCreateSong };
}

// En nombre de quién puede publicar: sus artistas y las salas que gestiona
export function postAuthorsFrom({ artists, organizers }: Memberships): PostAuthor[] {
  return [
    ...artists.map((a): PostAuthor => ({ type: 'artist', id: a.id, name: a.name })),
    ...organizers
      .filter((o) => o.type === 'venue')
      .map((v): PostAuthor => ({ type: 'venue', id: v.id, name: v.name })),
  ];
}

export function canCreateContent({
  canCreatePost,
  canCreateEvent,
  canCreateSong,
}: Permissions): boolean {
  return canCreatePost || canCreateEvent || canCreateSong;
}