import { router } from 'expo-router';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { findMockArtist, type MockArtist } from '../../features/artists/mocks/mockArtists';
import { getNextEvent } from '../../features/artists/utils/events';
import { FollowedArtistCard } from '../../features/follows/components/FollowedArtistCard';
import { NoFollowedArtists } from '../../features/follows/components/NoFollowedArtists';
import { useFollows } from '../../features/follows/FollowsContext';
import { colors } from '../../theme/colors';

// Orden de la lista (PA Ver las artistas seguidas: "definir el orden"):
// 1) por fecha del próximo evento, 2) sin eventos, por nombre, 3) perfiles no disponibles al final
function compareFollowed(a: MockArtist, b: MockArtist): number {
  if (a.isAvailable !== b.isAvailable) {
    return a.isAvailable ? -1 : 1;
  }
  const nextA = getNextEvent(a.events);
  const nextB = getNextEvent(b.events);
  if (nextA && nextB) {
    return new Date(nextA.startsAt).getTime() - new Date(nextB.startsAt).getTime();
  }
  if (nextA) return -1;
  if (nextB) return 1;
  return a.name.localeCompare(b.name, 'es');
}

export default function FollowingScreen() {
  const { followedIds } = useFollows();

  const artists = followedIds
    .map((id) => findMockArtist(id))
    .filter((artist): artist is MockArtist => artist !== undefined)
    .sort(compareFollowed);

  if (artists.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Text style={[styles.title, styles.titleAlone]}>Siguiendo</Text>
        <NoFollowedArtists
          // "Cerca de mí" vivirá en Explorar; de momento ambos botones llevan allí
          onExplore={() => router.navigate('/')}
          onNearby={() => router.navigate('/')}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={artists}
        keyExtractor={(artist) => artist.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Siguiendo</Text>
            <Text style={styles.count}>
              {artists.length} {artists.length === 1 ? 'artista' : 'artistas'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <FollowedArtistCard
            artist={item}
            onPress={() => router.push({ pathname: '/artists/[id]', params: { id: item.id } })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: 20,
    gap: 10,
  },
  header: {
    gap: 4,
    marginBottom: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  titleAlone: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  count: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 8,
  },
});