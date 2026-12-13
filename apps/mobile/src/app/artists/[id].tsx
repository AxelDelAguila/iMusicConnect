import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { ScreenBackground } from '@/components/ScreenBackground';
import { Toast, type ToastMessage } from '@/components/Toast';
import { ArtistProfileContent } from '@/features/artists/components/ArtistProfileContent';
import {
  ProfileStatusMessage,
  profileLoadErrorTexts,
  profileUnavailableTexts,
} from '@/features/artists/components/ProfileStatusMessage';
import { useArtistPage } from '@/features/artists/hooks/useArtistPage';
import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { useFollows } from '@/features/follows/FollowsContext';
import { colors } from '@/theme/colors';

// Pantalla de "Usuario visualiza perfil de artista" (diseño final «PERFIL ARTISTA»).
// La ruta es /artists/<id> (UUID de artist_profiles).
// Datos de Supabase: perfil, valoraciones y conciertos (useArtistPage) y publicaciones (useArtistPosts).
// Seguimiento: FollowsContext, guardado en la cuenta del usuario (UT Seguir artista).
export default function ArtistProfileScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;

  const { detail, status, retry } = useArtistPage(id);
  const insets = useSafeAreaInsets();
  const { isFollowing, follow, unfollow } = useFollows();
  // Para no ofrecer «Contratar artista» a quien gestiona este mismo artista
  const access = useUserRole();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmUnfollowVisible, setConfirmUnfollowVisible] = useState(false);

  const following = id ? isFollowing(id) : false;

  if (status === 'loading' || !id) {
    return (
      <ScreenBackground style={styles.center}>
        <ActivityIndicator size="large" color={colors.ink} />
        <StatusBar style="dark" />
      </ScreenBackground>
    );
  }

  // PA Perfil de artista no disponible (eliminado o enlace no válido)
  if (status === 'unavailable') {
    return (
      <ProfileStatusMessage
        {...profileUnavailableTexts}
        onAction={() => router.navigate('/')}
        onBack={() => router.back()}
      />
    );
  }

  // PA Error de carga del perfil
  if (status === 'error' || !detail) {
    return (
      <ProfileStatusMessage {...profileLoadErrorTexts} onAction={retry} onBack={() => router.back()} />
    );
  }

  const artistId = id;
  const artistName = detail.profile.name;
  // «Contratar artista»: solo en fichas ajenas que aceptan contrataciones
  const isOwnManagedArtist = access.artists.some(
    (artist) =>
      artist.id === artistId && (artist.role === 'owner' || artist.role === 'admin'),
  );
  const showBookButton = detail.profile.is_available_for_booking && !isOwnManagedArtist;

  // El botón cambia al instante, sin recargar el perfil (PA Seguir desde su perfil)
  async function handleFollow() {
    setToast(null);
    const result = await follow(artistId);
    if (result === 'needs-login') {
      // Al iniciar sesión se sigue automáticamente (PA Seguir sin haber iniciado sesión)
            router.push('/login');
    } else if (result === 'error') {
      setToast({
        message: `No se ha podido seguir a ${artistName}.`,
        actionLabel: 'Reintentar',
        onAction: handleFollow,
        variant: 'error',
      });
    } else {
      setToast({
        message: `Ahora sigues a ${artistName}. Te avisaremos de sus nuevos conciertos.`,
        actionLabel: 'Deshacer',
        onAction: handleUnfollow,
        variant: 'info',
      });
    }
  }

  async function handleUnfollow() {
    setToast(null);
    const result = await unfollow(artistId);
    if (result === 'error') {
      setToast({
        message: `No se ha podido dejar de seguir a ${artistName}.`,
        actionLabel: 'Reintentar',
        onAction: handleUnfollow,
        variant: 'error',
      });
    }
  }

  // Seguir directamente; dejar de seguir pide confirmación (PA Dejar de seguir)
  function handleToggleFollow() {
    if (following) {
      setToast(null);
      setConfirmUnfollowVisible(true);
    } else {
      void handleFollow();
    }
  }

  function handleConfirmUnfollow() {
    setConfirmUnfollowVisible(false);
    void handleUnfollow();
  }

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 24 }]}>
        <ArtistProfileContent
          artistId={artistId}
          detail={detail}
          isFollowing={following}
          onToggleFollow={handleToggleFollow}
          onBack={() => router.back()}
          showBookButton={showBookButton}
          onBook={() =>
            router.push({ pathname: '/artist/[id]/book', params: { id: artistId } })
          }
        />
      </ScrollView>

      <View style={styles.toastContainer}>
        <Toast
          visible={toast !== null}
          message={toast?.message ?? ''}
          actionLabel={toast?.actionLabel}
          onAction={toast?.onAction}
          variant={toast?.variant}
          onHide={() => setToast(null)}
        />
      </View>

      <ConfirmSheet
        visible={confirmUnfollowVisible}
        title={`¿Dejar de seguir a ${artistName}?`}
        message="Dejarás de recibir avisos de sus nuevos conciertos."
        confirmLabel="Dejar de seguir"
        onConfirm={handleConfirmUnfollow}
        onCancel={() => setConfirmUnfollowVisible(false)}
      />
      <StatusBar style="dark" />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: { gap: 32 },
  // Flota encima del contenido, cerca del borde inferior
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 32,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
