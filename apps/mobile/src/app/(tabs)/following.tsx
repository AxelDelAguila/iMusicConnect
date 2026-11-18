import { router } from 'expo-router';
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { formatShortDate } from '@/features/artists/utils/events';
import { useFollowedArtists, type FollowedArtist } from '@/features/follows/api/get-followed-artists';
import { FollowedArtistCard } from '@/features/follows/components/FollowedArtistCard';
import { NoFollowedArtists } from '@/features/follows/components/NoFollowedArtists';
import { useFollows } from '@/features/follows/FollowsContext';
import { colors } from '@/theme/colors';

const ARTIST_TYPE_LABEL = { solo: 'Solista', band: 'Banda' } as const;

// Orden de la lista (PA Ver las artistas seguidas: "definir el orden"):
// primero por fecha del próximo evento; las que no tienen eventos, al final por nombre
function compareFollowed(a: FollowedArtist, b: FollowedArtist): number {
  if (a.nextEvent && b.nextEvent) {
    return new Date(a.nextEvent.startsAt).getTime() - new Date(b.nextEvent.startsAt).getTime();
  }
  if (a.nextEvent) return -1;
  if (b.nextEvent) return 1;
  return a.name.localeCompare(b.name, 'es');
}

function nextEventLabel(artist: FollowedArtist): string | null {
  const event = artist.nextEvent;
  if (!event) return null;
  const place = event.venueName ? ` · ${event.venueName}` : '';
  return `Próximo: ${formatShortDate(event.startsAt)} · ${event.title}${place}`;
}

export default function FollowingScreen() {
  const { followedIds, isLoading: followsLoading } = useFollows();
  const query = useFollowedArtists(followedIds);

  const artists = [...(query.data ?? [])].sort(compareFollowed);

  function renderTitle() {
    return <Text style={[styles.title, styles.titleAlone]}>Siguiendo</Text>;
  }

  if (followsLoading || (query.isLoading && followedIds.length > 0)) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {renderTitle()}
        <ActivityIndicator style={styles.message} color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (query.isError) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {renderTitle()}
        <View style={styles.message}>
          <Text style={styles.messageText}>No se ha podido cargar tu lista de artistas seguidas.</Text>
          <Pressable onPress={() => query.refetch()}>
            <Text style={styles.link}>Reintentar</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // PA Sin artistas seguidas (también si no hay sesión iniciada)
  if (artists.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        {renderTitle()}
        <NoFollowedArtists
          // "Cerca de mí" está en Explorar; de momento ambos botones llevan allí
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
            name={item.name}
            subtitle={[ARTIST_TYPE_LABEL[item.type], item.city].filter(Boolean).join(' · ')}
            nextEventLabel={nextEventLabel(item)}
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
  message: {
    marginTop: 32,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  messageText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  link: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
});
