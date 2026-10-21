import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ConfirmSheet } from '../components/ConfirmSheet';
import { Toast } from '../components/Toast';
import { ArtistBioAndMedia } from '../features/artists/components/ArtistBioAndMedia';
import { ArtistEventsTabs } from '../features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from '../features/artists/components/ArtistProfileHeader';
import { ArtistsActionBar } from '../features/artists/components/ArtistsActionBar';
import { mockArtists } from '../features/artists/mocks/mockArtists';
import { useFollows } from '../features/follows/FollowsContext';

// Vista previa temporal del perfil de artista con datos de prueba.
// Cambia a mockArtists.duoCedro para ver el caso "Aún sin valoraciones".
const artist = mockArtists.martaRivas;

export default function HomeScreen() {
  const { isFollowing, follow, unfollow } = useFollows();
  const following = isFollowing(artist.id);
  const [toastVisible, setToastVisible] = useState(false);
  const [confirmUnfollowVisible, setConfirmUnfollowVisible] = useState(false);

  // El botón cambia al instante, sin recargar el perfil (PA Seguir desde su perfil)
  function handleFollow() {
    follow(artist.id);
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
    unfollow(artist.id);
    setConfirmUnfollowVisible(false);
  }

  function handleUndo() {
    unfollow(artist.id);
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
    backgroundColor: '#FAF1E4',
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
});