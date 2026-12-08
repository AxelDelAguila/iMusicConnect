import { useMyArtists, type MyArtist } from '@/features/artists/api/get-my-artists';
import { useMyOrganizers } from '@/features/events/api/get-my-organizers';

import { useSession } from '../api/use-session';
import type { Organizer } from '@/features/events/types/event';
import type { PostAuthor } from '@/features/posts/types/post';

import { permissionsFrom, postAuthorsFrom, type Permissions } from '../roles';

export type UserAccess = Permissions & {
  // Artistas de los que es miembro
  artists: MyArtist[];
  // En nombre de quién puede publicar: artistas y salas
  postAuthors: PostAuthor[];
  // Salas que gestiona (owner o admin)
  venues: Organizer[];
  isLoading: boolean;
};

// Único punto donde se calculan el rol y los permisos del usuario. Sin sesión → USUARIO.
export function useUserRole(): UserAccess {
  const { session, isLoading: sessionLoading } = useSession();
  const userId = session?.user.id;
  const artists = useMyArtists(userId);
  const organizers = useMyOrganizers(userId);
  const artistList = artists.data ?? [];
  const memberships = { artists: artistList, organizers: organizers.data ?? [] };

  return {
    ...permissionsFrom(memberships),
    artists: artistList,
    postAuthors: postAuthorsFrom(memberships),
    venues: memberships.organizers.filter((o) => o.type === 'venue'),
    isLoading: sessionLoading || (!!userId && (artists.isLoading || organizers.isLoading)),
  };
}
