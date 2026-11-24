import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';
import { ActivityIndicator, Image, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackIcon, ExternalLinkIcon } from '@/components/icons/UiIcons';
import { ScreenBackground } from '@/components/ScreenBackground';
import { CtaButton } from '@/components/ui/CtaButton';
import { GlassIconButton } from '@/components/ui/GlassIconButton';
import { ArtistGrid } from '@/features/artists/components/ArtistGrid';
import { ProfileStatusMessage } from '@/features/artists/components/ProfileStatusMessage';
import { EVENT_PLACEHOLDER, formatEventWhen, formatPrice, isWebUrl } from '@/features/discovery/event-format';
import { useEventDetail } from '@/features/discovery/hooks/useEventDetail';
import { genreLabel } from '@/features/genres/genres';
import { EventReviews } from '@/features/reviews/components/EventReviews';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// Página de un evento (diseño final «EVENTO»). La ruta es /events/<id> (UUID de events).
// Se abre desde la ficha del mapa, las tarjetas de «Cerca de mí» y el perfil de un artista.
export default function EventDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;
  const insets = useSafeAreaInsets();

  const { detail, status, retry } = useEventDetail(id ?? null);

  if (status === 'loading' || !id) {
    return (
      <ScreenBackground style={styles.center}>
        <ActivityIndicator size="large" color={colors.ink} />
        <StatusBar style="dark" />
      </ScreenBackground>
    );
  }

  // El evento se ha borrado o el enlace no es válido
  if (status === 'unavailable') {
    return (
      <ProfileStatusMessage
        icon="⊘"
        title="Este evento no está disponible"
        message="Puede que se haya cancelado o que el enlace ya no sea válido."
        actionLabel="Ir al mapa"
        onAction={() => router.navigate('/map')}
        onBack={() => router.back()}
      />
    );
  }

  if (status === 'error' || !detail) {
    return (
      <ProfileStatusMessage
        icon="⚠"
        title="No se ha podido cargar el evento"
        message="Revisa tu conexión e inténtalo de nuevo."
        actionLabel="Reintentar"
        onAction={retry}
        onBack={() => router.back()}
      />
    );
  }

  const { event } = detail;
  const ticketUrl = event.ticket_url && isWebUrl(event.ticket_url) ? event.ticket_url : null;
  const price = formatPrice(event.price);
  const place = [detail.venueName ?? 'Sala por confirmar', detail.address, detail.city].filter(
    (part): part is string => !!part,
  );

  return (
    <ScreenBackground>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}>
        {/* «foto artista»: imagen del evento o, si no tiene, la genérica de música */}
        <View style={styles.cover}>
          <Image
            source={event.picture_url ? { uri: event.picture_url } : EVENT_PLACEHOLDER}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
          <View style={{ paddingTop: insets.top + 8 }}>
            <GlassIconButton icon={<BackIcon />} onPress={() => router.back()} accessibilityLabel="Volver" />
          </View>
        </View>

        <View style={styles.body}>
          {/* «informacion» */}
          <View style={styles.info}>
            <Text style={typography.display}>{event.title}</Text>
            <View style={styles.lines}>
              <View style={styles.line}>
                <Text style={typography.bodyLarge}>{formatEventWhen(event.starts_at)}</Text>
                {price ? <Text style={typography.bodyLarge}>{price}</Text> : null}
                {/* Género (UT 976): no está en el diseño, se añade para no perder el dato */}
                {event.genres?.length ? <Text style={typography.bodyLarge}>{event.genres.map(genreLabel).join(', ')}</Text> : null}
              </View>
              <View style={[styles.line, styles.placeLine]}>
                {place.map((part) => (
                  <Text key={part} style={typography.bodyLarge}>
                    {part}
                  </Text>
                ))}
              </View>
            </View>
            {/* «Saber más»: web de entradas del evento (solo si tiene) */}
            {ticketUrl ? (
              <CtaButton
                label="Saber más"
                compact
                icon={<ExternalLinkIcon />}
                onPress={() => void Linking.openURL(ticketUrl)}
              />
            ) : null}
            {/* No está en el diseño: se mantiene a petición */}
            {event.description ? <Text style={typography.bodyLarge}>{event.description}</Text> : null}
          </View>

          {/* «artistas» */}
          <View style={styles.section}>
            <Text style={typography.sectionTitleLarge}>Artistas</Text>
            {detail.artists.length > 0 ? (
              <ArtistGrid
                artists={detail.artists.map((artist) => ({
                  id: artist.id,
                  name: artist.name,
                  avatarUrl: artist.avatar_url,
                }))}
              />
            ) : (
              <Text style={typography.bodyLarge}>Cartel por confirmar.</Text>
            )}
          </View>

          {/* Resumen de IA, reseñas y «Poner reseña» (no están en el diseño salvo el botón) */}
          <EventReviews eventId={event.id} />
        </View>
      </ScrollView>
      <StatusBar style="dark" />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  scroll: { gap: 20 },
  cover: {
    height: 216,
    paddingHorizontal: 16,
    backgroundColor: colors.brand02,
    overflow: 'hidden',
  },
  body: { paddingHorizontal: 16, gap: 36 },
  info: { gap: 16 },
  lines: { gap: 4 },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 16, rowGap: 4 },
  placeLine: { columnGap: 8 },
  section: { gap: 20 },
});
