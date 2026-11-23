import { useState } from 'react';
import { router } from 'expo-router';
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

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { genreLabels } from '@/constants/music-genres';
import { useSession } from '@/features/auth/api/use-session';
import { useCancelEvent } from '@/features/events/api/cancel-event';
import { useMyOrganizers } from '@/features/events/api/get-my-organizers';
import { toUserMessage } from '@/lib/errors';

import { EventReviews } from '../../reviews/components/EventReviews';
import { PIN_COLORS } from '../constants';
import type { EventArtist } from '../event-api';
import { EVENT_PLACEHOLDER, formatPrice, formatWhen, isWebUrl } from '../event-format';
import { useEventDetail } from '../hooks/useEventDetail';
import type { MapPoint } from '../types';
import { BottomSheet } from './BottomSheet';

interface Props {
  point: MapPoint;
  height: number;
  closing: boolean;
  onRequestClose: () => void;
  onClosed: () => void;
  onCancelled?: () => void;
}

const TYPE_LABEL = { solo: 'Solista', band: 'Banda' } as const;

function ArtistRow({ artist }: { artist: EventArtist }) {
  return (
    <View style={styles.row}>
      {artist.avatar_url ? (
        <Image source={{ uri: artist.avatar_url }} style={styles.smallAvatar} />
      ) : (
        <View style={[styles.smallAvatar, styles.artistPlaceholder]}>
          <Text style={styles.note}>♪</Text>
        </View>
      )}
      <View style={styles.flex}>
        <Text style={styles.itemTitle}>{artist.name}</Text>
        <Text style={styles.muted}>{TYPE_LABEL[artist.type]}</Text>
      </View>
    </View>
  );
}

export function EventSheet({ point, height, closing, onRequestClose, onClosed, onCancelled }: Props) {
  const { detail, status, retry } = useEventDetail(point.entityId);
  const event = detail?.event;
  const ticketUrl = event?.ticket_url && isWebUrl(event.ticket_url) ? event.ticket_url : null;
  const price = event ? formatPrice(event.price) : null;
  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const { session } = useSession();
  const { data: organizers = [] } = useMyOrganizers(session?.user.id);
  const cancelEvent = useCancelEvent();
  const { showToast } = useToast();

  // Mismo criterio que la DB: owner/admin del artista o de la sala organizadora.
  const canCancel =
    event?.status === 'scheduled' &&
    organizers.some(
      (o) =>
        (o.type === 'artist' && o.id === event.artist_profile_id) ||
        (o.type === 'venue' && o.id === event.venue_id),
    );

  function openEvent() {
    router.push({ pathname: '/events/[id]', params: { id: point.entityId } });
  }

  function handleConfirmCancel() {
    const eventId = point.entityId;
    setConfirmCancelOpen(false);
    cancelEvent.mutate(eventId, {
      onSuccess: () => {
        showToast('Evento cancelado');
        onCancelled?.();
      },
      onError: (error) => showToast(toUserMessage(error)),
    });
  }

  // Cabecera: la vista resumida del evento, siempre visible.
  const header = (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Image
          source={event?.picture_url ? { uri: event.picture_url } : EVENT_PLACEHOLDER}
          style={styles.picture}
          resizeMode="cover"
        />
        <View style={styles.flex}>
          <Text style={styles.title} numberOfLines={2}>
            {point.name}
          </Text>
          {event && <Text style={styles.muted}>{formatWhen(event.starts_at, event.ends_at)}</Text>}
          <Text style={styles.muted}>
            {[detail?.venueName, detail?.city, price, `${point.distanceKm.toFixed(1)} km`]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
        <Pressable onPress={onRequestClose} accessibilityRole="button" accessibilityLabel="Cerrar ficha" hitSlop={12}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>
      {/* Página completa del evento (/events/<id>) */}
      <Pressable style={styles.darkButton} onPress={openEvent} accessibilityRole="button">
        <Text style={styles.darkButtonText}>Ver evento</Text>
      </Pressable>
    </View>
  );

  return (
    <>
      <BottomSheet height={height} closing={closing} onClosed={onClosed} header={header}>
        {status === 'loading' && <ActivityIndicator style={styles.status} />}
        {status === 'unavailable' && (
          <Text style={[styles.status, styles.error]}>Este evento ya no está disponible.</Text>
        )}
        {status === 'error' && (
          <Pressable onPress={retry} accessibilityRole="button">
            <Text style={[styles.status, styles.error]}>No se pudo cargar el evento. Toca para reintentar.</Text>
          </Pressable>
        )}
        {detail && event && (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {event.status === 'cancelled' && (
              <Text style={styles.cancelled}>Este evento ha sido cancelado.</Text>
            )}
            {ticketUrl && event.status !== 'cancelled' && (
              <Pressable
                style={styles.darkButton}
                onPress={() => void Linking.openURL(ticketUrl)}
                accessibilityRole="link"
              >
                <Text style={styles.darkButtonText}>Comprar entradas</Text>
              </Pressable>
            )}

            {event.description ? <Text style={styles.description}>{event.description}</Text> : null}
            {event.genres.length > 0 && (
              <Text style={styles.muted}>Géneros: {genreLabels(event.genres).join(', ')}</Text>
            )}

            <Text style={styles.section}>Artistas</Text>
            {detail.artists.length > 0 ? (
              detail.artists.map((artist) => <ArtistRow key={artist.id} artist={artist} />)
            ) : (
              <Text style={styles.muted}>Cartel por confirmar.</Text>
            )}

            <Text style={styles.section}>Lugar</Text>
            <Text style={styles.itemTitle}>{detail.venueName ?? 'Sala por confirmar'}</Text>
            {detail.address ? <Text style={styles.muted}>{detail.address}</Text> : null}

            {/* Resumen de IA, reseñas y botón para dejar una (en events/[id] y aquí) */}
            {event.status !== 'cancelled' && <EventReviews eventId={point.entityId} />}

            {canCancel && (
              <Pressable
                style={[styles.cancelEventButton, cancelEvent.isPending && styles.disabledButton]}
                onPress={() => setConfirmCancelOpen(true)}
                disabled={cancelEvent.isPending}
                accessibilityRole="button"
              >
                <Text style={styles.cancelEventButtonText}>
                  {cancelEvent.isPending ? 'Cancelando…' : 'Cancelar evento'}
                </Text>
              </Pressable>
            )}
          </ScrollView>
        )}
      </BottomSheet>

      <ConfirmSheet
        visible={confirmCancelOpen}
        title="¿Cancelar este evento?"
        message="El evento dejará de estar disponible en el mapa. Esta acción no se puede deshacer."
        confirmLabel="Sí, cancelar"
        cancelLabel="Volver"
        onConfirm={handleConfirmCancel}
        onCancel={() => setConfirmCancelOpen(false)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: 12, paddingBottom: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  picture: { width: 56, height: 56, borderRadius: 10 },
  flex: { flex: 1 },
  title: { fontSize: 18, fontWeight: '700', color: '#1F2430' },
  muted: { fontSize: 13, color: '#5B6170' },
  close: { fontSize: 20, color: '#5B6170' },
  status: { padding: 16, textAlign: 'center', color: '#5B6170' },
  error: { color: '#8A6D00' },
  cancelled: { fontSize: 14, fontWeight: '600', color: '#8A6D00' },
  content: { paddingBottom: 32, gap: 8 },
  darkButton: {
    backgroundColor: '#2F2F3A',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  darkButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  description: { fontSize: 14, color: '#1F2430', lineHeight: 20 },
  section: { fontSize: 15, fontWeight: '700', color: '#1F2430', marginTop: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  smallAvatar: { width: 44, height: 44, borderRadius: 22 },
  artistPlaceholder: { backgroundColor: PIN_COLORS.artist, alignItems: 'center', justifyContent: 'center' },
  note: { color: PIN_COLORS.artistIcon, fontSize: 20 },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#1F2430' },
  cancelEventButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#B42318',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelEventButtonText: { color: '#B42318', fontSize: 15, fontWeight: '600' },
  disabledButton: { opacity: 0.5 },
});
