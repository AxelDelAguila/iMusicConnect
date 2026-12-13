import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { FollowingCounter } from '@/features/follows/components/FollowingCounter';

import type { ArtistDetail } from '@/features/discovery/artist-api';

import { ArtistConcerts } from './ArtistConcerts';
import { ArtistContentTabs } from './ArtistContentTabs';
import { ArtistProfileHeader } from './ArtistProfileHeader';

interface Props {
  artistId: string;
  detail: ArtistDetail;
  // Solo en el perfil público: volver y seguir
  onBack?: () => void;
  isFollowing?: boolean;
  onToggleFollow?: () => void;
  // Solo en el perfil propio: permite borrar publicaciones y fragmentos
  canDeleteContent?: boolean;
  // Solo en el perfil propio: engranaje que abre «Ajustes» (correo, editar perfil y cerrar sesión)
  onOpenSettings?: () => void;
  // Solo en el perfil propio: «Siguiendo» bajo el nombre con los artistas que sigue el usuario
  showFollowing?: boolean;
  // Solo en el perfil propio: tocar el autor de una publicación o canción abre el perfil público
  linkToPublicProfile?: boolean;
  // Solo en el perfil público ajeno: botón «Contratar artista» bajo la tarjeta de presentación
  showBookButton?: boolean;
  onBook?: () => void;
  // Solo en el perfil propio del owner/admin: pestaña «Opciones» (contrataciones)
  showBookingOptions?: boolean;
}

// Contenido del perfil de artista (diseño «PERFIL ARTISTA»): cabecera, conciertos y publicaciones.
// Lo usan el perfil público (/artists/<id>) y el perfil propio de un ARTISTA (pestaña Perfil).
export function ArtistProfileContent({
  artistId,
  detail,
  onBack,
  isFollowing,
  onToggleFollow,
  canDeleteContent = false,
  onOpenSettings,
  showFollowing = false,
  linkToPublicProfile = false,
  showBookButton = false,
  onBook,
  showBookingOptions = false,
}: Props) {
  return (
    <>
      {/* El número de seguidores no se muestra por ahora (PA Privacidad: "si procede") */}
      <ArtistProfileHeader
        name={detail.profile.name}
        avatarUrl={detail.profile.avatar_url}
        bio={detail.profile.bio}
        genres={detail.profile.genres}
        averageRating={detail.ratingAverage}
        isFollowing={isFollowing}
        onToggleFollow={onToggleFollow}
        onBack={onBack}
        onOpenSettings={onOpenSettings}
        followingStat={showFollowing ? <FollowingCounter /> : undefined}
        showBookButton={showBookButton}
        onBook={onBook}
      />
      <View style={styles.sections}>
        <ArtistConcerts upcoming={detail.events} past={detail.pastEvents} />
        <ArtistContentTabs
          artistId={artistId}
          artistName={detail.profile.name}
          artistAvatarUrl={detail.profile.avatar_url}
          reviews={detail.reviews}
          canDelete={canDeleteContent}
          onPressAuthor={
            linkToPublicProfile
              ? () => router.push({ pathname: '/artists/[id]', params: { id: artistId } })
              : undefined
          }
          showOptions={showBookingOptions}
          bookingAvailable={detail.profile.is_available_for_booking}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  sections: { paddingHorizontal: 16, gap: 32 },
});
