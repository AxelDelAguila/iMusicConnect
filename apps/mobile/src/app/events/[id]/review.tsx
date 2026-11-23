import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useToast } from '@/components/ToastProvider';
import { ScreenBackground } from '@/components/ScreenBackground';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { formatEventDay } from '@/features/discovery/event-format';
import { useEventDetail } from '@/features/discovery/hooks/useEventDetail';
import { CreateReviewForm } from '@/features/reviews/components/CreateReviewForm';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

// «CREAR RESEÑA» del diseño. La ruta es /events/<id>/review (requiere sesión, ver _layout).
export default function NewReviewScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : null;
  const { detail, status, retry } = useEventDetail(id);
  const { showToast } = useToast();

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <ModalHeader title="Nueva reseña" onClose={() => router.back()} />

        {status === 'loading' ? <ActivityIndicator color={colors.ink} /> : null}
        {status === 'error' || status === 'unavailable' ? (
          <Pressable style={styles.padded} onPress={retry} accessibilityRole="button">
            <Text style={typography.bodyLarge}>No se ha podido cargar el evento. Toca para reintentar.</Text>
          </Pressable>
        ) : null}

        {detail && id ? (
          <>
            {/* «datos»: evento, día y sala */}
            <View style={[styles.padded, styles.data]}>
              <Text style={styles.eventTitle}>{detail.event.title}</Text>
              <View style={styles.line}>
                <Text style={typography.bodyLarge}>{formatEventDay(detail.event.starts_at)}</Text>
                {detail.venueName ? <Text style={typography.bodyLarge}>{detail.venueName}</Text> : null}
              </View>
            </View>
            <View style={styles.padded}>
              <View style={styles.divider} />
            </View>
            <CreateReviewForm
              eventId={id}
              artists={detail.artists}
              defaultArtistId={detail.event.artist_profile_id}
              onSuccess={() => {
                showToast('Reseña publicada. ¡Gracias por contarlo!');
                router.back();
              }}
            />
          </>
        ) : null}
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, paddingTop: 16, gap: 24 },
  padded: { paddingHorizontal: 16 },
  data: { gap: 8 },
  // 24 Medium, tracking −5 %
  eventTitle: { fontFamily: fonts.medium, fontSize: 24, lineHeight: 25, letterSpacing: -1.2, color: colors.ink },
  line: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 48, rowGap: 4 },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
});
