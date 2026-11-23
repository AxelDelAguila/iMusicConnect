import { router } from 'expo-router';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { genreLabels } from '@/constants/music-genres';

import type { ArtistAlbum, ArtistEvent, ArtistReview } from '../artist-api';
import { useArtistDetail } from '../hooks/useArtistDetail';
import { PIN_COLORS } from '../constants';
import type { MapPoint } from '../types';
import { BottomSheet } from './BottomSheet';

interface Props {
  point: MapPoint;
  height: number;
  /** Cuando pasa a true, la hoja se desliza hacia abajo y al terminar llama a onClosed. */
  closing: boolean;
  /** Pide cerrar la ficha (botón ✕). */
  onRequestClose: () => void;
  /** La hoja ya ha terminado de deslizarse fuera de la pantalla: se puede quitar. */
  onClosed: () => void;
}

const TYPE_LABEL = { solo: 'Solista', band: 'Banda' } as const;
const ALBUM_LABEL = { album: 'Álbum', ep: 'EP' } as const;

function formatEventDate(iso: string): { day: string; month: string } {
  const date = new Date(iso);
  return {
    day: String(date.getDate()),
    month: date.toLocaleDateString('es-ES', { month: 'short' }).replace('.', ''),
  };
}

function Stars({ rating }: { rating: number }) {
  const full = Math.round(rating);
  return <Text style={styles.stars}>{'★'.repeat(full) + '☆'.repeat(Math.max(0, 5 - full))}</Text>;
}

function EventRow({ event }: { event: ArtistEvent }) {
  const { day, month } = formatEventDate(event.starts_at);
  return (
    <View style={styles.eventRow}>
      <View style={styles.dateBox}>
        <Text style={styles.dateDay}>{day}</Text>
        <Text style={styles.dateMonth}>{month}</Text>
      </View>
      <View style={styles.flex}>
        <Text style={styles.itemTitle}>{event.title}</Text>
        {event.venue_name && <Text style={styles.muted}>{event.venue_name}</Text>}
      </View>
    </View>
  );
}

function AlbumRow({ album }: { album: ArtistAlbum }) {
  return (
    <View style={styles.eventRow}>
      {album.cover_url ? (
        <Image source={{ uri: album.cover_url }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Text style={styles.coverNote}>♪</Text>
        </View>
      )}
      <View style={styles.flex}>
        <Text style={styles.itemTitle}>{album.title}</Text>
        <Text style={styles.muted}>
          {[ALBUM_LABEL[album.type], album.release_date?.slice(0, 4)].filter(Boolean).join(' · ')}
        </Text>
      </View>
    </View>
  );
}

function ReviewRow({ review }: { review: ArtistReview }) {
  return (
    <View style={styles.review}>
      <View style={styles.reviewHeader}>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/users/[id]',
              params: { id: review.userId },
            })
          }
          accessibilityRole="button"
          accessibilityLabel={`Ver perfil de ${review.authorName}`}
        >
          <Text style={styles.itemTitle}>{review.authorName}</Text>
        </Pressable>

        <Text style={styles.muted}>{review.created_at.slice(0, 10)}</Text>
      </View>

      <Stars rating={review.rating} />
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
    </View>
  );
}

export function ArtistSheet({ point, height, closing, onRequestClose, onClosed }: Props) {
  const { detail, status, retry } = useArtistDetail(point.entityId);
  const profile = detail?.profile;

  function openProfile() {
    router.push({ pathname: '/artists/[id]', params: { id: point.entityId } });
  }

  // Cabecera: la vista resumida del artista, siempre visible.
  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        {profile?.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.coverPlaceholder]}>
            <Text style={styles.coverNote}>♪</Text>
          </View>
        )}
        <View style={styles.flex}>
          <Text style={styles.name} numberOfLines={1}>
            {point.name}
            {profile?.is_verified ? ' ✓' : ''}
          </Text>
          <Text style={styles.muted}>
            {[profile ? TYPE_LABEL[profile.type] : null, profile?.city, `${point.distanceKm.toFixed(1)} km`]
              .filter(Boolean)
              .join(' · ')}
          </Text>
          {detail && (
            <Text style={styles.muted}>
              {detail.ratingAverage !== null
                ? `★ ${detail.ratingAverage.toFixed(1)} (${detail.ratingCount} ${detail.ratingCount === 1 ? 'reseña' : 'reseñas'})`
                : 'Sin valoraciones todavía'}
            </Text>
          )}
        </View>
        <Pressable onPress={onRequestClose} accessibilityRole="button" accessibilityLabel="Cerrar ficha" hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      <Pressable style={styles.profileButton} onPress={openProfile} accessibilityRole="button">
        <Text style={styles.profileButtonText}>Ver perfil</Text>
      </Pressable>
    </View>
  );

  return (
    <BottomSheet height={height} closing={closing} onClosed={onClosed} header={header}>
      {/* Ficha completa: al desplazar se ve el resto. */}
      {status === 'loading' && <ActivityIndicator style={styles.status} />}
      {status === 'error' && (
        <Pressable onPress={retry} accessibilityRole="button">
          <Text style={[styles.status, styles.error]}>No se pudo cargar la ficha. Toca para reintentar.</Text>
        </Pressable>
      )}
      {detail && (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {profile?.bio ? <Text style={styles.bio}>{profile.bio}</Text> : null}
          {profile && profile.genres.length > 0 && (
            <Text style={styles.muted}>Géneros: {genreLabels(profile.genres).join(', ')}</Text>
          )}

          <Text style={styles.section}>Próximos conciertos</Text>
          {detail.events.length > 0 ? (
            detail.events.map((event) => <EventRow key={event.id} event={event} />)
          ) : (
            <Text style={styles.muted}>No hay conciertos programados.</Text>
          )}

          <Text style={styles.section}>Música publicada</Text>
          {detail.albums.length > 0 ? (
            detail.albums.map((album) => <AlbumRow key={album.id} album={album} />)
          ) : (
            <Text style={styles.muted}>Todavía no ha publicado música.</Text>
          )}

          <Text style={styles.section}>Reseñas ({detail.ratingCount})</Text>
          {detail.reviews.length > 0 ? (
            detail.reviews.map((review) => <ReviewRow key={review.id} review={review} />)
          ) : (
            <Text style={styles.muted}>Todavía no hay reseñas.</Text>
          )}
        </ScrollView>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { gap: 12, paddingBottom: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  profileButton: {
    backgroundColor: '#2F2F3A',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  profileButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  avatar: { width: 56, height: 56, borderRadius: 12 },
  flex: { flex: 1 },
  name: { fontSize: 18, fontWeight: '700', color: '#1F2430' },
  muted: { fontSize: 13, color: '#5B6170' },
  close: { fontSize: 20, color: '#5B6170' },
  status: { padding: 16, textAlign: 'center', color: '#5B6170' },
  error: { color: '#8A6D00' },
  content: { paddingBottom: 32, gap: 8 },
  bio: { fontSize: 14, color: '#1F2430', lineHeight: 20 },
  section: { fontSize: 15, fontWeight: '700', color: '#1F2430', marginTop: 12 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  dateBox: {
    width: 44,
    alignItems: 'center',
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F1EEF6',
  },
  dateDay: { fontSize: 16, fontWeight: '700', color: '#2F2F3A' },
  dateMonth: { fontSize: 11, color: '#5B6170', textTransform: 'capitalize' },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#1F2430' },
  cover: { width: 44, height: 44, borderRadius: 8 },
  coverPlaceholder: { backgroundColor: PIN_COLORS.artist, alignItems: 'center', justifyContent: 'center' },
  coverNote: { color: PIN_COLORS.artistIcon, fontSize: 20 },
  review: { gap: 2, paddingVertical: 6 },
  reviewHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  stars: { fontSize: 13, color: '#E0A400' },
  comment: { fontSize: 13, color: '#1F2430' },
});
