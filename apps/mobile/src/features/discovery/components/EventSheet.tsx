import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formatPrice, formatShortWhen } from '../event-format';
import { useEventDetail } from '../hooks/useEventDetail';
import type { MapPoint } from '../types';

interface Props {
  // Concierto seleccionado en el mapa (null = ficha cerrada)
  point: MapPoint | null;
  onClose: () => void;
}

// «pop-up concierto» del diseño: detalles, artistas y «Saber más» (página del evento).
export function EventSheet({ point, onClose }: Props) {
  const { detail, status, retry } = useEventDetail(point?.entityId ?? null);
  const event = detail?.event;
  const price = event ? formatPrice(event.price) : null;

  function go(pathname: '/events/[id]' | '/artists/[id]', id: string) {
    onClose();
    router.push({ pathname, params: { id } });
  }

  return (
    <GradientSheet
      visible={point !== null}
      title={point?.name ?? ''}
      titleSize="large"
      onClose={onClose}
      footer={point ? <CtaButton label="Saber más" onPress={() => go('/events/[id]', point.entityId)} /> : null}
    >
      {status === 'loading' ? <ActivityIndicator color={colors.ink} /> : null}
      {status === 'unavailable' ? <Text style={typography.bodyLarge}>Este evento ya no está disponible.</Text> : null}
      {status === 'error' ? (
        <Pressable onPress={retry} accessibilityRole="button">
          <Text style={typography.bodyLarge}>No se pudo cargar el evento. Toca para reintentar.</Text>
        </Pressable>
      ) : null}

      {event && detail ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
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
        </ScrollView>
      ) : null}
    </GradientSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: 32 },
  section: { gap: 8 },
  lines: { gap: 4 },
  line: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 4 },
  artists: { gap: 4 },
});
