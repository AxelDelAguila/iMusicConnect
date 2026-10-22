import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ConfirmSheet } from '../../components/ConfirmSheet';
import { Toast } from '../../components/Toast';
import { ArtistBioAndMedia } from '../../features/artists/components/ArtistBioAndMedia';
import { ArtistEventsTabs } from '../../features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from '../../features/artists/components/ArtistProfileHeader';
import { ArtistsActionBar } from '../../features/artists/components/ArtistsActionBar';
import { findMockArtist } from '../../features/artists/mocks/mockArtists';
import { useFollows } from '../../features/follows/FollowsContext';
import { colors } from '../../theme/colors';

// Perfil de un artista. La ruta es /artist/<id>, p. ej. /artist/marta-rivas
export default function ArtistProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const artist = findMockArtist(id);

  const { isFollowing, follow, unfollow } = useFollows();
  const following = isFollowing(id);
  const [toastVisible, setToastVisible] = useState(false);
  const [confirmUnfollowVisible, setConfirmUnfollowVisible] = useState(false);

  // Provisional: la pantalla completa de "perfil no disponible" es parte de la UT del perfil
  if (!artist || !artist.isAvailable) {
    return (
      <View style={styles.unavailable}>
        <Text style={styles.unavailableText}>Este perfil no está disponible</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.unavailableLink}>Volver</Text>
        </Pressable>
      </View>
    );
  }

  // El botón cambia al instante, sin recargar el perfil (PA Seguir desde su perfil)
  function handleFollow() {
    follow(id);
    setToastVisible(true);
  }

  // Seguir directamente; para dejar de seguir se pide confirmación (PA Dejar de seguir)
  function handleToggleFollow() {
    if (following) {
      setToastVisible(false);
      setConfirmUnfollowVisible(true);
    } else {
      handleFollow();
    }
  }

  function handleConfirmUnfollow() {
    unfollow(id);
    setConfirmUnfollowVisible(false);
  }

  function handleUndo() {
    unfollow(id);
    setToastVisible(false);
  }

  return (
    <View style={styles.container}>
      {/* La parte que se desplaza */}
      <ScrollView contentContainerStyle={styles.content}>
        <ArtistProfileHeader
          {...artist}
          // El usuario actual no está incluido en followersCount de los datos de prueba
          followersCount={(artist.followersCount ?? 0) + (following ? 1 : 0)}
          isFollowing={following}
          onToggleFollow={handleToggleFollow}
          onBack={() => router.back()}
        />
        <ArtistBioAndMedia bio={artist.bio} />
        <ArtistEventsTabs
          events={artist.events}
          isFollowing={following}
          onFollow={handleFollow}
        />
      </ScrollView>

      <View style={styles.toastContainer}>
        <Toast
          visible={toastVisible}
          message={`Ahora sigues a ${artist.name}. Te avisaremos de sus nuevos conciertos.`}
          actionLabel="Deshacer"
          onAction={handleUndo}
          onHide={() => setToastVisible(false)}
        />
      </View>

      {/* Fuera del ScrollView, así se queda fija abajo */}
      <ArtistsActionBar artistName={artist.name} />

      <ConfirmSheet
        visible={confirmUnfollowVisible}
        title={`¿Dejar de seguir a ${artist.name}?`}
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
  unavailable: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: colors.background,
  },
  unavailableText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
  },
  unavailableLink: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.accent,
  },
});