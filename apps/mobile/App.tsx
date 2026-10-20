import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet } from 'react-native';
import { ArtistEventsTabs } from './src/features/artists/components/ArtistEventsTabs';
import { ArtistProfileHeader } from './src/features/artists/components/ArtistProfileHeader';
import { mockArtists } from './src/features/artists/mocks/mockArtists';

// Vista previa temporal del perfil de artista con datos de prueba.
// Cambia a mockArtists.duoCedro para ver el caso "Aún sin valoraciones".
const artist = mockArtists.martaRivas;

export default function App() {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ArtistProfileHeader {...artist} />
      <ArtistEventsTabs events={artist.events} />
      <StatusBar style="dark" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF1E4',
  },
  content: {
    paddingBottom: 32,
  },
});