import { router } from 'expo-router';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { CtaButton } from '@/components/ui/CtaButton';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { useSession } from '@/features/auth/api/use-session';
import { useSentBookingRequests, type SentBookingRequest } from '@/features/booking/api/sent-booking-requests';
import { budgetFormat, eventDateFormat, STATUS_COLOR, STATUS_LABEL } from '@/features/booking/format';
import { postCardFrame } from '@/features/posts/components/card-style';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// «Mis solicitudes»: las solicitudes de contratación que ha enviado el usuario y
// la respuesta del artista (pendiente, aceptada o rechazada). Se abre desde Ajustes.
export default function SentBookingRequestsScreen() {
  const { session } = useSession();
  const requests = useSentBookingRequests(session?.user.id);

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <ModalHeader title="Mis solicitudes" onClose={() => router.back()} />

        {requests.isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.ink} />
          </View>
        ) : requests.isError ? (
          <View style={styles.center}>
            <Text style={[typography.bodyLarge, styles.centerText]}>
              No se han podido cargar tus solicitudes.
            </Text>
            <CtaButton label="Reintentar" variant="light" compact onPress={() => void requests.refetch()} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.list}
            refreshControl={
              <RefreshControl refreshing={requests.isRefetching} onRefresh={() => void requests.refetch()} />
            }
          >
            {requests.data?.length === 0 ? (
              <Text style={[typography.bodyLarge, styles.centerText]}>
                Aún no has enviado ninguna solicitud de contratación.
              </Text>
            ) : null}
            {requests.data?.map((request) => <SentRequestCard key={request.id} request={request} />)}
          </ScrollView>
        )}
      </SafeAreaView>
    </ScreenBackground>
  );
}

function SentRequestCard({ request }: { request: SentBookingRequest }) {
  const answered = request.status !== 'pending';
  return (
    <View style={[postCardFrame, styles.card]}>
      <View style={styles.row}>
        <Pressable
          style={styles.flex}
          onPress={() => router.push(`/artists/${request.artist_profile_id}`)}
          accessibilityRole="link"
        >
          <Text style={typography.bodyMedium} numberOfLines={1}>
            {request.artist_name ?? 'Artista'}
          </Text>
        </Pressable>
        <View style={[styles.pill, { backgroundColor: STATUS_COLOR[request.status] }]}>
          <Text style={[typography.body, styles.pillText]}>{STATUS_LABEL[request.status]}</Text>
        </View>
      </View>

      <View style={styles.row}>
        <Detail label="Fecha del evento" value={eventDateFormat.format(new Date(request.event_date))} />
        <Detail label="Presupuesto" value={budgetFormat.format(request.budget)} />
      </View>

      <Text style={typography.body} numberOfLines={3}>
        {request.message}
      </Text>

      <Text style={[typography.body, styles.muted]}>
        {answered
          ? `${STATUS_LABEL[request.status]} el ${new Date(request.updated_at).toLocaleDateString('es-ES')}`
          : `Enviada el ${new Date(request.created_at).toLocaleDateString('es-ES')} · esperando respuesta`}
      </Text>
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
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, paddingHorizontal: 16 },
  centerText: { textAlign: 'center' },
  list: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 40, gap: 16 },
  card: { paddingHorizontal: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pill: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { color: colors.white },
  muted: { opacity: 0.6 },
});
