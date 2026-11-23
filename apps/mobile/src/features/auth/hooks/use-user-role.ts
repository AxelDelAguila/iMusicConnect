import { useMyArtists, type MyArtist } from '@/features/artists/api/get-my-artists';
import { useMyOrganizers } from '@/features/events/api/get-my-organizers';

import { useSession } from '../api/use-session';
import { permissionsFrom, type Permissions } from '../roles';

export type UserAccess = Permissions & {
  // Artistas con los que puede publicar
  artists: MyArtist[];
  isLoading: boolean;
};

// Único punto donde se calculan el rol y los permisos del usuario. Sin sesión → USUARIO.
export function useUserRole(): UserAccess {
  const { session, isLoading: sessionLoading } = useSession();
  const userId = session?.user.id;
  const artists = useMyArtists(userId);
  const organizers = useMyOrganizers(userId);
  const artistList = artists.data ?? [];

  return {
    ...permissionsFrom({ artists: artistList, organizers: organizers.data ?? [] }),
    artists: artistList,
    isLoading: sessionLoading || (!!userId && (artists.isLoading || organizers.isLoading)),
  };
}
