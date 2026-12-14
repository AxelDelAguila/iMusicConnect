import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { postCardFrame } from '@/features/posts/components/card-style';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import {
  useReceivedBookingRequests,
  useUpdateBookingRequestStatus,
  type BookingRequestStatus,
  type ReceivedBookingRequest,
} from '../api/received-booking-requests';
import { budgetFormat, eventDateFormat, STATUS_COLOR, STATUS_LABEL } from '../format';

interface Props {
  artistId: string;
}

// Pestaña «Opciones» del perfil propio (owner/admin): solicitudes de contratación
// recibidas, con su estado y botones para aceptarlas o rechazarlas.
export function BookingRequestsInbox({ artistId }: Props) {
  const requests = useReceivedBookingRequests(artistId);
  const pending = requests.data?.filter((r) => r.status === 'pending').length ?? 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={typography.sectionTitle}>Solicitudes recibidas</Text>
        {pending > 0 ? (
          <View style={styles.badge}>
            <Text style={[typography.body, styles.badgeText]}>{pending}</Text>
          </View>
        ) : null}
      </View>

      {requests.isLoading ? <ActivityIndicator color={colors.ink} /> : null}

      {requests.isError ? (
        <View style={[postCardFrame, styles.card]}>
          <Text style={[typography.body, styles.error]}>
            No se han podido cargar las solicitudes.
          </Text>
          <CtaButton label="Reintentar" variant="light" compact onPress={() => void requests.refetch()} />
        </View>
      ) : null}

      {requests.data && requests.data.length === 0 ? (
        <Text style={typography.body}>Todavía no has recibido ninguna solicitud de contratación.</Text>
      ) : null}

      {requests.data?.map((request) => (
        <BookingRequestCard key={request.id} artistId={artistId} request={request} />
      ))}
    </View>
  );
}

function BookingRequestCard({ artistId, request }: { artistId: string; request: ReceivedBookingRequest }) {
  const update = useUpdateBookingRequestStatus(artistId);
  const busy = update.isPending;
  const setStatus = (status: BookingRequestStatus) => update.mutate({ id: request.id, status });

  return (
    <View style={[postCardFrame, styles.card]}>
      <View style={styles.row}>
        <Text style={[typography.bodyMedium, styles.flex]} numberOfLines={1}>
          {request.requester_name}
        </Text>
        <Text style={[typography.body, styles.status, { color: STATUS_COLOR[request.status] }]}>
          {STATUS_LABEL[request.status]}
        </Text>
      </View>

      <Pressable
        onPress={() => void Linking.openURL(`mailto:${request.contact_email}`)}
        accessibilityRole="link"
        accessibilityLabel={`Escribir a ${request.contact_email}`}
      >
        <Text style={[typography.body, styles.link]}>{request.contact_email}</Text>
      </Pressable>

      <View style={styles.details}>
        <Detail label="Fecha del evento" value={eventDateFormat.format(new Date(request.event_date))} />
        <Detail label="Presupuesto" value={budgetFormat.format(request.budget)} />
      </View>

      <Text style={typography.bodyLarge}>{request.message}</Text>

      <Text style={[typography.body, styles.muted]}>
        Recibida el {new Date(request.created_at).toLocaleDateString('es-ES')}
      </Text>

      {request.status === 'pending' ? (
        <View style={styles.actions}>
          <View style={styles.flex}>
            <CtaButton label="Rechazar" variant="light" onPress={() => setStatus('declined')} disabled={busy} />
          </View>
          <View style={styles.flex}>
            <CtaButton label="Aceptar" onPress={() => setStatus('accepted')} loading={busy} />
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => setStatus('pending')}
          disabled={busy}
          accessibilityRole="button"
          style={({ pressed }) => (pressed || busy ? styles.dimmed : undefined)}
        >
          <Text style={[typography.body, styles.link]}>Marcar como pendiente</Text>
        </Pressable>
      )}

      {update.isError ? (
        <Text style={[typography.body, styles.error]}>
          No se ha podido actualizar la solicitud. Inténtalo de nuevo.
        </Text>
      ) : null}
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.flex}>
      <Text style={[typography.body, styles.muted]}>{label}</Text>
      <Text style={typography.bodyMedium}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  badge: {
    minWidth: 24,
    height: 24,
    borderRadius: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand02,
  },
  badgeText: { color: colors.white },
  card: { paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  status: { fontWeight: '600' },
  details: { flexDirection: 'row', gap: 12 },
  actions: { flexDirection: 'row', gap: 12 },
  link: { textDecorationLine: 'underline' },
  muted: { opacity: 0.6 },
  error: { color: colors.danger },
  dimmed: { opacity: 0.5 },
});
