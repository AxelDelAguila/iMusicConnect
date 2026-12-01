import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { AudioWaveIcon, GridIcon, StarIcon } from '@/components/icons/UiIcons';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { ArtistReview } from '@/features/discovery/artist-api';
import { useArtistPosts } from '@/features/posts/api/get-artist-posts';
import { PostCard } from '@/features/posts/components/PostCard';
import { ArtistSongs } from '@/features/songs/components/ArtistSongs';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { ArtistReviews } from './ArtistReviews';

type Tab = 'posts' | 'audio' | 'reviews';

interface Props {
  artistId: string;
  artistName: string;
  artistAvatarUrl: string | null;
  reviews: ArtistReview[];
}

// «publicaciones» del diseño: selector de iconos con publicaciones, audio y reseñas.
export function ArtistContentTabs({ artistId, artistName, artistAvatarUrl, reviews }: Props) {
  const [tab, setTab] = useState<Tab>('posts');

  return (
    <View style={styles.container}>
      <SegmentedControl
        options={[
          { key: 'posts', icon: <GridIcon />, accessibilityLabel: 'Publicaciones' },
          { key: 'audio', icon: <AudioWaveIcon />, accessibilityLabel: 'Audio' },
          { key: 'reviews', icon: <StarIcon />, accessibilityLabel: 'Reseñas' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'posts' ? (
        <ArtistPosts artistId={artistId} artistName={artistName} artistAvatarUrl={artistAvatarUrl} />
      ) : null}
      {/* Las publicaciones aún no admiten audio: la pestaña queda preparada */}
      {tab === 'audio' ? (
        <ArtistSongs
          key={artistId}
          artistId={artistId}
          artistName={artistName}
          artistAvatarUrl={artistAvatarUrl}
        />
      ) : null}
      {tab === 'reviews' ? <ArtistReviews reviews={reviews} /> : null}
    </View>
  );
}

function ArtistPosts({ artistId, artistName, artistAvatarUrl }: Omit<Props, 'reviews'>) {
  const posts = useArtistPosts(artistId);

  if (posts.isLoading) return <ActivityIndicator color={colors.ink} />;
  if (posts.isError) {
    return (
      <Pressable onPress={() => void posts.refetch()} accessibilityRole="button">
        <Text style={typography.bodyLarge}>No se pudieron cargar las publicaciones. Toca para reintentar.</Text>
      </Pressable>
    );
  }
  if (!posts.data?.length) {
    return <Text style={typography.bodyLarge}>Este artista todavía no ha publicado nada.</Text>;
  }

  return (
    <View style={styles.list}>
      {posts.data.map((post, index) => (
        <View key={post.id} style={styles.list}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <PostCard post={post} artistName={artistName} artistAvatarUrl={artistAvatarUrl} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  list: { gap: 24 },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
});
