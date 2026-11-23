import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { Toast, type ToastMessage } from '@/components/Toast';
import { ArtistBioAndMedia } from '@/features/artists/components/ArtistBioAndMedia';
import { ArtistEventsTabs } from '@/features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from '@/features/artists/components/ArtistProfileHeader';
import { ArtistsActionBar } from '@/features/artists/components/ArtistsActionBar';
import {
  ProfileStatusMessage,
  profileLoadErrorTexts,
  profileUnavailableTexts,
} from '@/features/artists/components/ProfileStatusMessage';
import { useArtistPage } from '@/features/artists/hooks/useArtistPage';
import { toArtistEvents, toHeaderProps } from '@/features/artists/mappers/artistDetailMapper';
import { useFollows } from '@/features/follows/FollowsContext';
import { colors } from '@/theme/colors';
import { ArtistReviews } from '@/features/artists/components/ArtistReviews';

// Pantalla de "Usuario visualiza perfil de artista". La ruta es /artists/<id> (UUID de artist_profiles).
// Datos de Supabase: perfil, valoraciones y próximos eventos (useArtistPage).
// Seguimiento: FollowsContext, guardado en la cuenta del usuario (UT Seguir artista).
export default function ArtistProfileScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;

  const { detail, status, retry } = useArtistPage(id);
  const { isFollowing, follow, unfollow } = useFollows();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [confirmUnfollowVisible, setConfirmUnfollowVisible] = useState(false);

  const following = id ? isFollowing(id) : false;

  if (status === 'loading' || !id) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <StatusBar style="dark" />
      </View>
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

  // El botón cambia al instante, sin recargar el perfil (PA Seguir desde su perfil)
  async function handleFollow() {
    setToast(null);
    const result = await follow(artistId);
    if (result === 'needs-login') {
      // Al iniciar sesión se sigue automáticamente (PA Seguir sin haber iniciado sesión)
            router.push({ pathname: '/login', params: { from: 'follow' } });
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
    <View style={styles.container}>
      {/* Parte que se desplaza */}
      <ScrollView contentContainerStyle={styles.content}>
        <ArtistProfileHeader
          {...toHeaderProps(detail)}
          // El número de seguidores no se muestra por ahora (PA Privacidad: "si procede")
          isFollowing={following}
          onToggleFollow={handleToggleFollow}
          onBack={() => router.back()}
        />
        <ArtistBioAndMedia bio={detail.profile.bio} />
        <ArtistReviews reviews={detail.reviews} />
        <ArtistEventsTabs
          events={toArtistEvents(detail)}
          onPressEvent={(event) =>
            router.push({ pathname: '/events/[id]', params: { id: event.id } })
          }
          isFollowing={following}
          onFollow={() => void handleFollow()}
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

      {/* Barra fija en la parte inferior */}
      <ArtistsActionBar artistName={artistName} />

      <ConfirmSheet
        visible={confirmUnfollowVisible}
        title={`¿Dejar de seguir a ${artistName}?`}
        message="Dejarás de recibir avisos de sus nuevos conciertos."
        confirmLabel="Dejar de seguir"
        onConfirm={handleConfirmUnfollow}
        onCancel={() => setConfirmUnfollowVisible(false)}
      />
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 24,
  },
  // Flota encima del contenido, justo por encima de la barra inferior
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 96,
  },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
