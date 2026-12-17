import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import { useSession } from '@/features/auth/api/use-session';
import { useCancelEvent } from '@/features/events/api/cancel-event';
import { useMyOrganizers } from '@/features/events/api/get-my-organizers';
import { toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { getInitials } from '../../artists/components/ArtistProfileHeader';
import { useEventReviews } from '../../reviews/api/event-reviews';
import type { EventDetail } from '../event-api';
import { useEventDetail } from '../hooks/useEventDetail';
import type { MapPoint } from '../types';
import { EventTags, EventWhenWhere } from './EventKeyInfo';

interface Props {
  // Concierto seleccionado en el mapa (null = ficha cerrada)
  point: MapPoint | null;
  onClose: () => void;
  /** Tras cancelar, el mapa recarga los puntos. */
  onCancelled?: () => void;
}

// «pop-up concierto» del diseño: resumen del evento (etiquetas, cuándo y dónde, artistas y el inicio
// de la descripción), cancelación para sus organizadores y «Ver evento». Las reseñas, el resumen de IA
// y el enlace de entradas están en la página del evento.
export function EventSheet({ point, onClose, onCancelled }: Props) {
  const { detail, status, retry } = useEventDetail(point?.entityId ?? null);
  const event = detail?.event;

  const [confirmCancelOpen, setConfirmCancelOpen] = useState(false);
  const { session } = useSession();
  const { data: organizers = [] } = useMyOrganizers(session?.user.id);
  const cancelEvent = useCancelEvent();
  const { showToast } = useToast();

  // Mismo criterio que la RPC: owner/admin del artista o de la sala organizadora.
  const canCancel =
    event?.status === 'scheduled' &&
    organizers.some(
      (organizer) =>
        (organizer.type === 'artist' && organizer.id === event.artist_profile_id) ||
        (organizer.type === 'venue' && organizer.id === event.venue_id),
    );

  function go(pathname: '/events/[id]' | '/artists/[id]', id: string) {
    onClose();
    router.push({ pathname, params: { id } });
  }

  function handleConfirmCancel() {
    const eventId = point?.entityId;
    setConfirmCancelOpen(false);
    if (!eventId) return;
    cancelEvent.mutate(eventId, {
      onSuccess: () => {
        showToast('Evento cancelado');
        onCancelled?.();
        onClose();
      },
      onError: (error) => showToast(toUserMessage(error)),
    });
  }

  return (
    <>
      <GradientSheet
        visible={point !== null}
        title={point?.name ?? ''}
        titleSize="large"
        onClose={onClose}
        footer={
          point ? <CtaButton label="Ver evento" onPress={() => go('/events/[id]', point.entityId)} /> : null
        }
      >
        {status === 'loading' ? <ActivityIndicator color={colors.ink} /> : null}
        {status === 'unavailable' ? (
          <Text style={typography.bodyLarge}>Este evento ya no está disponible.</Text>
        ) : null}
        {status === 'error' ? (
          <Pressable onPress={retry} accessibilityRole="button">
            <Text style={typography.bodyLarge}>No se pudo cargar el evento. Toca para reintentar.</Text>
          </Pressable>
        ) : null}

        {event && detail ? (
          <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {event.status === 'cancelled' ? (
              <Text style={[typography.bodyLarge, styles.cancelled]}>Este evento ha sido cancelado.</Text>
            ) : null}

            <EventSummary eventId={event.id} detail={detail} onOpenArtist={(id) => go('/artists/[id]', id)} />

            {canCancel ? (
              <Pressable
                style={[styles.cancelButton, cancelEvent.isPending && styles.disabled]}
                onPress={() => setConfirmCancelOpen(true)}
                disabled={cancelEvent.isPending}
                accessibilityRole="button"
              >
                <Text style={styles.cancelText}>
                  {cancelEvent.isPending ? 'Cancelando…' : 'Cancelar evento'}
                </Text>
              </Pressable>
            ) : null}
          </ScrollView>
        ) : null}
      </GradientSheet>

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

// Resumen del evento: etiquetas (con la valoración), cuándo y dónde, artistas y descripción recortada.
function EventSummary({
  eventId,
  detail,
  onOpenArtist,
}: {
  eventId: string;
  detail: EventDetail;
  onOpenArtist: (id: string) => void;
}) {
  const { event } = detail;
  const { data: reviews } = useEventReviews(eventId);
  const count = reviews?.length ?? 0;
  const rating = count > 0 ? { average: reviews!.reduce((sum, r) => sum + r.rating, 0) / count, count } : null;

  return (
    <View style={styles.summary}>
      <EventTags price={event.price} genres={event.genres} rating={rating} />
      <EventWhenWhere
        startsAt={event.starts_at}
        endsAt={event.ends_at}
        venueName={detail.venueName}
        address={detail.address}
        city={detail.city}
      />
      {detail.artists.length > 0 ? (
        <View style={styles.artists}>
          {detail.artists.map((artist) => (
            <Pressable
              key={artist.id}
              style={styles.artist}
              onPress={() => onOpenArtist(artist.id)}
              accessibilityRole="link"
              accessibilityLabel={`Ver perfil de ${artist.name}`}
            >
              {artist.avatar_url ? (
                <Image source={{ uri: artist.avatar_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, styles.placeholder]}>
                  <Text style={styles.initials}>{getInitials(artist.name)}</Text>
                </View>
              )}
              <Text style={styles.artistName} numberOfLines={2}>
                {artist.name}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <Text style={typography.bodyLarge}>Cartel por confirmar.</Text>
      )}
      {event.description ? (
        <Text style={typography.body} numberOfLines={2}>
          {event.description}
        </Text>
      ) : null}
    </View>
  );
}

const ARTIST_SIZE = 56;

const styles = StyleSheet.create({
  content: { gap: 20 },
  summary: { gap: 16 },
  // Artistas: foto redonda y el nombre debajo, en fila
  artists: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  artist: { width: ARTIST_SIZE + 16, alignItems: 'center', gap: 6 },
  avatar: { width: ARTIST_SIZE, height: ARTIST_SIZE, borderRadius: ARTIST_SIZE / 2 },
  placeholder: { backgroundColor: colors.brand02, alignItems: 'center', justifyContent: 'center' },
  initials: { ...typography.bodyMedium, color: colors.white },
  artistName: { ...typography.body, textAlign: 'center' },
  cancelled: { color: colors.error },
  cancelButton: {
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelText: { color: colors.error, fontWeight: '700' },
  disabled: { opacity: 0.5 },
});
