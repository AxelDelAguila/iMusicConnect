import { useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import { genreLabels } from '@/constants/music-genres';
import { useSession } from '@/features/auth/api/use-session';
import { useCancelEvent } from '@/features/events/api/cancel-event';
import { useMyOrganizers } from '@/features/events/api/get-my-organizers';
import { toUserMessage } from '@/lib/errors';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formatPrice, formatShortWhen, isWebUrl } from '../event-format';
import { useEventDetail } from '../hooks/useEventDetail';
import type { MapPoint } from '../types';
import { EventReviews } from '../../reviews/components/EventReviews';

interface Props {
  // Concierto seleccionado en el mapa (null = ficha cerrada)
  point: MapPoint | null;
  onClose: () => void;
  /** Tras cancelar, el mapa recarga los puntos. */
  onCancelled?: () => void;
}

// «pop-up concierto» del diseño: detalles, artistas, reseñas, cancelación y «Ver evento».
export function EventSheet({ point, onClose, onCancelled }: Props) {
  const { detail, status, retry } = useEventDetail(point?.entityId ?? null);
  const event = detail?.event;
  const price = event ? formatPrice(event.price) : null;
  const ticketUrl = event?.ticket_url && isWebUrl(event.ticket_url) ? event.ticket_url : null;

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

            <View style={styles.section}>
              <Text style={typography.heading3}>Detalles</Text>
              <View style={styles.lines}>
                <View style={styles.line}>
                  <Text style={typography.bodyLarge}>{formatShortWhen(event.starts_at)}</Text>
                  {price ? <Text style={typography.bodyLarge}>{price}</Text> : null}
                </View>
                <View style={styles.line}>
                  {[detail.venueName ?? 'Sala por confirmar', detail.address, detail.city]
                    .filter((part): part is string => !!part)
                    .map((part) => (
                      <Text key={part} style={typography.bodyLarge}>
                        {part}
                      </Text>
                    ))}
                </View>
              </View>
              {event.description ? <Text style={typography.bodyLarge}>{event.description}</Text> : null}
              {event.genres.length > 0 ? (
                <Text style={typography.bodyLarge}>Géneros: {genreLabels(event.genres).join(', ')}</Text>
              ) : null}
              {ticketUrl && event.status !== 'cancelled' ? (
                <Pressable
                  onPress={() => void Linking.openURL(ticketUrl)}
                  accessibilityRole="link"
                >
                  <Text style={styles.link}>Comprar entradas</Text>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.section}>
              <Text style={typography.heading3}>Artistas</Text>
              {detail.artists.length > 0 ? (
                <View style={styles.artists}>
                  {detail.artists.map((artist) => (
                    <Pressable
                      key={artist.id}
                      onPress={() => go('/artists/[id]', artist.id)}
                      accessibilityRole="link"
                      accessibilityLabel={`Ver perfil de ${artist.name}`}
                    >
                      <Text style={typography.bodyMedium}>{artist.name}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : (
                <Text style={typography.bodyLarge}>Cartel por confirmar.</Text>
              )}
            </View>

            {event.status !== 'cancelled' && point ? <EventReviews eventId={point.entityId} /> : null}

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

const styles = StyleSheet.create({
  content: { gap: 32 },
  section: { gap: 8 },
  lines: { gap: 4 },
  line: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 },
  artists: { gap: 4 },
  cancelled: { color: colors.error },
  link: { ...typography.bodyLarge, color: colors.accent, textDecorationLine: 'underline' },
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
