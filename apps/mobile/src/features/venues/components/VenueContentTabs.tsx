import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { GridIcon, StarIcon } from '@/components/icons/UiIcons';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { ArtistReviews } from '@/features/artists/components/ArtistReviews';
import { PostList } from '@/features/posts/components/PostList';
import { authorSubtitle } from '@/features/posts/format';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useVenue, useVenuePosts, useVenueReviews } from '../api/get-venue-content';

type Tab = 'posts' | 'reviews';

interface Props {
  venueId: string;
  // Perfil propio: cada publicación tiene la opción de borrarla
  canDelete?: boolean;
}

// Mismo selector de iconos que el perfil de artista, pero una sala solo tiene
// sus publicaciones y las valoraciones recibidas (sin canciones).
export function VenueContentTabs({ venueId, canDelete = false }: Props) {
  const [tab, setTab] = useState<Tab>('posts');

  return (
    <View style={styles.container}>
      <SegmentedControl
        options={[
          { key: 'posts', icon: <GridIcon />, accessibilityLabel: 'Publicaciones' },
          { key: 'reviews', icon: <StarIcon />, accessibilityLabel: 'Valoraciones' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'posts' ? <VenuePosts venueId={venueId} canDelete={canDelete} /> : null}
      {tab === 'reviews' ? <VenueReviews venueId={venueId} /> : null}
    </View>
  );
}

function VenuePosts({ venueId, canDelete }: Props) {
  const venue = useVenue(venueId);
  const posts = useVenuePosts(venueId);
  return (
    <PostList
      posts={posts}
      authorName={venue.data?.name ?? 'Sala'}
      authorAvatarUrl={venue.data?.avatar_url ?? null}
      emptyText="Esta sala todavía no ha publicado nada."
      authorSubtitle={authorSubtitle('venue', venue.data?.city)}
      canDelete={canDelete}
    />
  );
}

function VenueReviews({ venueId }: { venueId: string }) {
  const reviews = useVenueReviews(venueId);

  if (reviews.isLoading) return <ActivityIndicator color={colors.ink} />;
  if (reviews.isError) {
    return (
      <Pressable onPress={() => void reviews.refetch()} accessibilityRole="button">
        <Text style={typography.bodyLarge}>No se pudieron cargar las valoraciones. Toca para reintentar.</Text>
      </Pressable>
    );
  }
  return (
    <ArtistReviews
      reviews={reviews.data ?? []}
      emptyText="Los eventos de esta sala todavía no tienen valoraciones."
    />
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
});
