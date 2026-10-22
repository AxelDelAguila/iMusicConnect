import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { mockArtistList } from '../../features/artists/mocks/mockArtists';
import { colors } from '../../theme/colors';

// Provisional: lista de artistas de prueba para poder abrir sus perfiles.
// Se sustituirá por "Cerca de mí" y la búsqueda.
export default function ExploreScreen() {
  const artists = mockArtistList.filter((artist) => artist.isAvailable);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explorar</Text>
        <Text style={styles.subtitle}>Artistas de prueba</Text>

        {artists.map((artist) => (
          <Pressable
            key={artist.id}
            style={styles.row}
            onPress={() => router.push({ pathname: '/artist/[id]', params: { id: artist.id } })}
          >
            <Text style={styles.name}>{artist.name}</Text>
            <Text style={styles.genres}>{artist.genres.join(' · ')}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 6,
  },
  row: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.text,
  },
  genres: {
    fontSize: 12,
    color: colors.textMuted,
  },
});