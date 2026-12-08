import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AudioWaveIcon, GridIcon, StarIcon } from '@/components/icons/UiIcons';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { ArtistReview } from '@/features/discovery/artist-api';
import { useArtistPosts } from '@/features/posts/api/get-artist-posts';
import { PostList } from '@/features/posts/components/PostList';
import { ArtistSongs } from '@/features/songs/components/ArtistSongs';

import { ArtistReviews } from './ArtistReviews';

type Tab = 'posts' | 'audio' | 'reviews';

interface Props {
  artistId: string;
  artistName: string;
  artistAvatarUrl: string | null;
  reviews: ArtistReview[];
  // Perfil propio: cada publicación y fragmento tiene la opción de borrarlo
  canDelete?: boolean;
  // Perfil propio: tocar el autor de una publicación o canción abre el perfil público
  onPressAuthor?: () => void;
}

// «publicaciones» del diseño: selector de iconos con publicaciones, audio y reseñas.
export function ArtistContentTabs({
  artistId,
  artistName,
  artistAvatarUrl,
  reviews,
  canDelete = false,
  onPressAuthor,
}: Props) {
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
          onPressAuthor={onPressAuthor}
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
          onPressAuthor={onPressAuthor}
        />
      ) : null}
      {tab === 'reviews' ? <ArtistReviews artistId={artistId} reviews={reviews} /> : null}
    </View>
  );
}

function ArtistPosts({ artistId, artistName, artistAvatarUrl, canDelete, onPressAuthor }: Omit<Props, 'reviews'>) {
  const posts = useArtistPosts(artistId);
  return (
    <PostList
      posts={posts}
      authorName={artistName}
      authorAvatarUrl={artistAvatarUrl}
      emptyText="Este artista todavía no ha publicado nada."
      canDelete={canDelete}
      onPressAuthor={onPressAuthor}
    />
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
});
