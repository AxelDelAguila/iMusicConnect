import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { AudioWaveIcon, GridIcon, StarIcon } from '@/components/icons/UiIcons';
import { useToast } from '@/components/ToastProvider';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { ArtistReview } from '@/features/discovery/artist-api';
import { useDeletePost } from '@/features/posts/api/delete-post';
import { useArtistPosts } from '@/features/posts/api/get-artist-posts';
import { PostCard } from '@/features/posts/components/PostCard';
import type { Post } from '@/features/posts/types/post';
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
  // Perfil propio: cada publicación y fragmento tiene la opción de borrarlo
  canDelete?: boolean;
}

// «publicaciones» del diseño: selector de iconos con publicaciones, audio y reseñas.
export function ArtistContentTabs({ artistId, artistName, artistAvatarUrl, reviews, canDelete = false }: Props) {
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
        <ArtistPosts
          artistId={artistId}
          artistName={artistName}
          artistAvatarUrl={artistAvatarUrl}
          canDelete={canDelete}
        />
      ) : null}
      {/* Las publicaciones aún no admiten audio: la pestaña queda preparada */}
      {tab === 'audio' ? (
        <ArtistSongs
          key={artistId}
          artistId={artistId}
          artistName={artistName}
          artistAvatarUrl={artistAvatarUrl}
          canDelete={canDelete}
        />
      ) : null}
      {tab === 'reviews' ? <ArtistReviews artistId={artistId} reviews={reviews} /> : null}
    </View>
  );
}

function ArtistPosts({ artistId, artistName, artistAvatarUrl, canDelete }: Omit<Props, 'reviews'>) {
  const posts = useArtistPosts(artistId);
  const deletePost = useDeletePost();
  const { showToast } = useToast();
  // Publicación pendiente de confirmar su borrado
  const [toDelete, setToDelete] = useState<Post | null>(null);

  function confirmDelete() {
    const post = toDelete;
    setToDelete(null);
    if (!post) return;
    deletePost.mutate(post, {
      onSuccess: () => showToast('Publicación eliminada.'),
      onError: () => showToast('No se ha podido borrar la publicación. Inténtalo de nuevo.'),
    });
  }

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
          <PostCard
            post={post}
            artistName={artistName}
            artistAvatarUrl={artistAvatarUrl}
            onDelete={canDelete && !deletePost.isPending ? () => setToDelete(post) : undefined}
          />
        </View>
      ))}
      <ConfirmSheet
        visible={toDelete !== null}
        title="¿Borrar esta publicación?"
        message="Se eliminará de tu perfil y ningún usuario podrá verla. Esta acción no se puede deshacer."
        confirmLabel="Borrar"
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  list: { gap: 24 },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
});
