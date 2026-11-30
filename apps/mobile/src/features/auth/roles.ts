import type { MyArtist } from '@/features/artists/api/get-my-artists';
import type { Organizer } from '@/features/events/types/event';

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
// - posts_insert: miembro (owner, admin o member) del artista → puede publicar
// - events_insert: can_manage_event() → owner o admin del artista o de la sala
// - tracks_write_admins: owner o admin del artista → puede publicar canciones
// Las publicaciones son de un artista (posts.artist_profile_id): una SALA no publica.
// Si es miembro de un artista y gestiona una sala, gana ARTISTA.

export function permissionsFrom({ artists, organizers }: Memberships): Permissions {
  const canCreatePost = artists.length > 0;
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

export function canCreateContent({
  canCreatePost,
  canCreateEvent,
  canCreateSong,
}: Permissions): boolean {
  return canCreatePost || canCreateEvent || canCreateSong;
}