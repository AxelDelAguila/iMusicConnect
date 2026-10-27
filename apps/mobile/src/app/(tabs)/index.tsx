import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConfirmSheet } from '../../components/ConfirmSheet';
import {
  mockArtistList,
  mockSearchRadiusKm,
  type MockArtist,
} from '../../features/artists/mocks/mockArtists';
import { ArtistFollowCard } from '../../features/follows/components/ArtistFollowCard';
import { useFollows } from '../../features/follows/FollowsContext';
import { colors } from '../../theme/colors';

// "Cerca de mí": artistas dentro del radio de búsqueda, de la más cercana a la más lejana
export default function NearbyScreen() {
  const { isFollowing, follow, unfollow } = useFollows();
  // Artista que se va a dejar de seguir (null = panel cerrado)
  const [artistToUnfollow, setArtistToUnfollow] = useState<MockArtist | null>(null);

  const artists = mockArtistList
    .filter((artist) => artist.isAvailable && artist.distanceKm <= mockSearchRadiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);

  // Seguir directamente; para dejar de seguir se pide confirmación (PA Dejar de seguir)
  function handleToggleFollow(artist: MockArtist) {
    if (isFollowing(artist.id)) {
      setArtistToUnfollow(artist);
    } else {
      follow(artist.id);
    }
  }

  function handleConfirmUnfollow() {
    if (artistToUnfollow) {
      unfollow(artistToUnfollow.id);
    }
    setArtistToUnfollow(null);
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={artists}
        keyExtractor={(artist) => artist.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Cerca de mí</Text>
            <Text style={styles.subtitle}>
              Radio {mockSearchRadiusKm} km · {artists.length}{' '}
              {artists.length === 1 ? 'artista' : 'artistas'}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <ArtistFollowCard
            artist={item}
            isFollowing={isFollowing(item.id)}
            onToggleFollow={() => handleToggleFollow(item)}
            onPress={() => router.push({ pathname: '/artists/[id]', params: { id: item.id } })}
          />
        )}
      />

      <ConfirmSheet
        visible={artistToUnfollow !== null}
        title={`¿Dejar de seguir a ${artistToUnfollow?.name ?? ''}?`}
        message="Dejarás de recibir avisos de sus nuevos conciertos."
        confirmLabel="Dejar de seguir"
        onConfirm={handleConfirmUnfollow}
        onCancel={() => setArtistToUnfollow(null)}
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
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
  },
});