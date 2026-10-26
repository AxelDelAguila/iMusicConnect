import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ArtistBioAndMedia } from '../features/artists/components/ArtistBioAndMedia';
import { ArtistEventsTabs } from '../features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from '../features/artists/components/ArtistProfileHeader';
import { ArtistsActionBar } from '../features/artists/components/ArtistsActionBar';
import { mockArtists } from '../features/artists/mocks/mockArtists';

// Vista previa temporal del perfil de artista con datos de prueba.
// Cambia a mockArtists.duoCedro para ver el caso "Aún sin valoraciones".
const artist = mockArtists.martaRivas;

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      {/* La parte que se desplaza */}
      <ScrollView contentContainerStyle={styles.content}>
        <ArtistProfileHeader {...artist} />
        <ArtistBioAndMedia bio={artist.bio} />
        <ArtistEventsTabs events={artist.events} />
      </ScrollView>

      {/* Fuera del ScrollView, así se queda fija abajo */}
      <ArtistsActionBar artistName={artist.name} />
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
});