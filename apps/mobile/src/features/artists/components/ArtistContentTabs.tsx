import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AudioWaveIcon, GridIcon, SlidersIcon, StarIcon } from '@/components/icons/UiIcons';
import { SegmentedControl, type SegmentOption } from '@/components/ui/SegmentedControl';
import { ArtistBookingOptions } from '@/features/booking/components/ArtistBookingOptions';
import { BookingRequestsInbox } from '@/features/booking/components/BookingRequestsInbox';
import type { ArtistReview } from '@/features/discovery/artist-api';
import { useArtistPosts } from '@/features/posts/api/get-artist-posts';
import { PostList } from '@/features/posts/components/PostList';
import { ArtistSongs } from '@/features/songs/components/ArtistSongs';

import { ArtistReviews } from './ArtistReviews';

type Tab = 'posts' | 'audio' | 'reviews' | 'options';

interface Props {
  artistId: string;
  artistName: string;
  artistAvatarUrl: string | null;
  reviews: ArtistReview[];
  // Perfil propio: cada publicación y fragmento tiene la opción de borrarlo
  canDelete?: boolean;
  // Perfil propio: tocar el autor de una publicación o canción abre el perfil público
  onPressAuthor?: () => void;
  // Perfil propio del owner/admin: muestra la pestaña «Opciones» (contrataciones)
  showOptions?: boolean;
  // Estado actual de las solicitudes de contratación (is_available_for_booking)
  bookingAvailable?: boolean;
}

// «publicaciones» del diseño: selector de iconos con publicaciones, audio y reseñas.
// En el perfil propio de quien gestiona el artista se añade «Opciones» (4 iconos).
export function ArtistContentTabs({
  artistId,
  artistName,
  artistAvatarUrl,
  reviews,
  canDelete = false,
  onPressAuthor,
  showOptions = false,
  bookingAvailable = true,
}: Props) {
  const [tab, setTab] = useState<Tab>('posts');

  const options: SegmentOption<Tab>[] = [
    { key: 'posts', icon: <GridIcon />, accessibilityLabel: 'Publicaciones' },
    { key: 'audio', icon: <AudioWaveIcon />, accessibilityLabel: 'Audio' },
    { key: 'reviews', icon: <StarIcon />, accessibilityLabel: 'Reseñas' },
    ...(showOptions
      ? [{ key: 'options' as Tab, icon: <SlidersIcon />, accessibilityLabel: 'Opciones' }]
      : []),
  ];

  return (
    <View style={styles.container}>
      <SegmentedControl options={options} value={tab} onChange={setTab} />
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
      {tab === 'options' && showOptions ? (
        // La key incluye el valor guardado: si el perfil se refresca con otro
        // estado (p. ej. lo cambió otro admin), el interruptor se remonta con él
        <>
          <ArtistBookingOptions
            key={`${artistId}:${bookingAvailable}`}
            artistId={artistId}
            initialAvailable={bookingAvailable}
          />
          <BookingRequestsInbox artistId={artistId} />
        </>
      ) : null}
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
