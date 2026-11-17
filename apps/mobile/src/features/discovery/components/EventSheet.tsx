import { useState } from 'react';
import CreateReviewForm from '../../artists/components/CreateReviewForm';
import ReviewSummaryCard from '../../ai-summary/components/ReviewSummaryCard';
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { EventArtist } from '../event-api';
import { useEventDetail } from '../hooks/useEventDetail';
import { PIN_COLORS } from '../constants';
import type { MapPoint } from '../types';
import { BottomSheet } from './BottomSheet';

interface Props {
  point: MapPoint;
  height: number;
  closing: boolean;
  onRequestClose: () => void;
  onClosed: () => void;
}

const TYPE_LABEL = { solo: 'Solista', band: 'Banda' } as const;

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatWhen(startsAt: string, endsAt: string | null): string {
  const start = new Date(startsAt);
  const date = capitalize(
    start.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
  );
  const time = (d: Date) => d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  return endsAt ? `${date} Â· ${time(start)} - ${time(new Date(endsAt))}` : `${date} Â· ${time(start)}`;
}

// Solo se abren enlaces web: la URL viene de la base de datos.
function isWebUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

function ArtistRow({ artist }: { artist: EventArtist }) {
  return (
    <View style={styles.row}>
      {artist.avatar_url ? (
        <Image source={{ uri: artist.avatar_url }} style={styles.smallAvatar} />
      ) : (
        <View style={[styles.smallAvatar, styles.artistPlaceholder]}>
          <Text style={styles.note}>â™ª</Text>
        </View>
      )}
      <View style={styles.flex}>
        <Text style={styles.itemTitle}>{artist.name}</Text>
        <Text style={styles.muted}>{TYPE_LABEL[artist.type]}</Text>
      </View>
    </View>
  );
}

export function EventSheet({ point, height, closing, onRequestClose, onClosed }: Props) {
  const { detail, status, retry } = useEventDetail(point.entityId);
  const event = detail?.event;
  const ticketUrl = event?.ticket_url && isWebUrl(event.ticket_url) ? event.ticket_url : null;
  const [showReviewForm, setShowReviewForm] = useState(false);
  // Cabecera: la vista resumida del evento, siempre visible.
  const header = (
    <View style={styles.header}>
      {event?.picture_url ? (
        <Image source={{ uri: event.picture_url }} style={styles.picture} />
      ) : (
        <View style={[styles.picture, styles.picturePlaceholder]}>
          <Text style={styles.ticket}>ðŸŽ«</Text>
        </View>
      )}
      <View style={styles.flex}>
        <Text style={styles.title} numberOfLines={2}>
          {point.name}
        </Text>
        {event && <Text style={styles.muted}>{formatWhen(event.starts_at, event.ends_at)}</Text>}
        <Text style={styles.muted}>
          {[detail?.venueName, detail?.city, `${point.distanceKm.toFixed(1)} km`]
            .filter(Boolean)
            .join(' Â· ')}
        </Text>
      </View>
      <Pressable onPress={onRequestClose} accessibilityRole="button" accessibilityLabel="Cerrar ficha" hitSlop={12}>
        <Text style={styles.close}>âœ•</Text>
      </Pressable>
    </View>
  );

  return (
    <BottomSheet height={height} closing={closing} onClosed={onClosed} header={header}>
      {status === 'loading' && <ActivityIndicator style={styles.status} />}
      {status === 'error' && (
        <Pressable onPress={retry} accessibilityRole="button">
          <Text style={[styles.status, styles.error]}>No se pudo cargar el evento. Toca para reintentar.</Text>
        </Pressable>
      )}
      {detail && event && (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {ticketUrl && (
            <Pressable
              style={styles.ticketButton}
              onPress={() => void Linking.openURL(ticketUrl)}
              accessibilityRole="link"
            >
              <Text style={styles.ticketButtonText}>Comprar entradas</Text>
            </Pressable>
          )}

          {event.description ? <Text style={styles.description}>{event.description}</Text> : null}

          <Text style={styles.section}>Artistas</Text>
          {detail.artists.length > 0 ? (
            detail.artists.map((artist) => <ArtistRow key={artist.id} artist={artist} />)
          ) : (
            <Text style={styles.muted}>Cartel por confirmar.</Text>
          )}

          <Text style={styles.section}>Lugar</Text>
          <Text style={styles.itemTitle}>{detail.venueName ?? 'Sala por confirmar'}</Text>
          {detail.address ? <Text style={styles.muted}>{detail.address}</Text> : null}

          {/* Overview de IA: la tarjeta gestiona su propio botÃ³n y estados */}
          <ReviewSummaryCard targetType="event" targetId={point.entityId} />

          <Pressable
            style={styles.reviewButton}
            onPress={() => setShowReviewForm(true)}
            accessibilityRole="button"
          >
            <Text style={styles.reviewButtonText}>Dejar reseÃ±a</Text>
          </Pressable>
          {showReviewForm && (
            <CreateReviewForm
              eventId={point.entityId}
             onCancel={() => setShowReviewForm(false)}
              onSuccess={() => setShowReviewForm(false)}
            />
          )}
        </ScrollView>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 },
  picture: { width: 56, height: 56, borderRadius: 10 },
  picturePlaceholder: { backgroundColor: PIN_COLORS.event, alignItems: 'center', justifyContent: 'center' },
  ticket: { fontSize: 24 },
  flex: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: '#1F2430' },
  muted: { fontSize: 13, color: '#5B6170' },
  close: { fontSize: 20, color: '#5B6170' },
  status: { padding: 16, textAlign: 'center', color: '#5B6170' },
  error: { color: '#8A6D00' },
  content: { paddingBottom: 32, gap: 8 },
  ticketButton: {
    backgroundColor: '#2F2F3A',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  ticketButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  description: { fontSize: 14, color: '#1F2430', lineHeight: 20 },
  section: { fontSize: 15, fontWeight: '700', color: '#1F2430', marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  smallAvatar: { width: 44, height: 44, borderRadius: 22 },
  artistPlaceholder: { backgroundColor: PIN_COLORS.artist, alignItems: 'center', justifyContent: 'center' },
  note: { color: PIN_COLORS.artistIcon, fontSize: 20 },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#1F2430' },
  reviewButton: {
    backgroundColor: '#2F2F3A',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  reviewButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
},
});
