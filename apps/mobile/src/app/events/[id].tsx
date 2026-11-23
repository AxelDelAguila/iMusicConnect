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
import { StatusBar } from 'expo-status-bar';
import { router, useLocalSearchParams } from 'expo-router';

import { ProfileStatusMessage } from '@/features/artists/components/ProfileStatusMessage';
import type { EventArtist } from '@/features/discovery/event-api';
import {
  EVENT_PLACEHOLDER,
  formatPrice,
  formatWhen,
  isWebUrl,
} from '@/features/discovery/event-format';
import { useEventDetail } from '@/features/discovery/hooks/useEventDetail';
import { GenreTag } from '@/features/genres/components/GenreTag';
import { EventReviews } from '@/features/reviews/components/EventReviews';
import { colors } from '@/theme/colors';

// Página de detalle de un evento. La ruta es /events/<id> (UUID de events).
// Se abre desde la ficha del evento en el mapa y desde los eventos del perfil de un artista.
export default function EventDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : undefined;

  const { detail, status, retry } = useEventDetail(id ?? null);

  if (status === 'loading' || !id) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.accent} />
        <StatusBar style="dark" />
      </View>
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
  const place = [detail.venueName, detail.city].filter(Boolean).join(' · ');

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Portada: imagen del evento o, si no tiene, la imagen genérica de música */}
        <View style={styles.cover}>
          <Image
            source={event.picture_url ? { uri: event.picture_url } : EVENT_PLACEHOLDER}
            style={styles.coverImage}
            resizeMode="cover"
            accessibilityIgnoresInvertColors
          />
          <Pressable
            style={styles.backButton}
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Volver"
          >
            <Text style={styles.backButtonText}>‹</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.when}>{formatWhen(event.starts_at, event.ends_at)}</Text>
          {place ? <Text style={styles.muted}>{place}</Text> : null}
          <GenreTag genres={event.genres} />
          {price ? (
            <View style={styles.priceChip}>
              <Text style={styles.priceText}>{price}</Text>
            </View>
          ) : null}

          {ticketUrl ? (
            <Pressable
              style={styles.primaryButton}
              onPress={() => void Linking.openURL(ticketUrl)}
              accessibilityRole="link"
            >
              <Text style={styles.primaryButtonText}>Comprar entradas</Text>
            </Pressable>
          ) : null}

          {event.description ? (
            <>
              <Text style={styles.section}>Sobre el evento</Text>
              <Text style={styles.description}>{event.description}</Text>
            </>
          ) : null}

          <Text style={styles.section}>Artistas</Text>
          {detail.artists.length > 0 ? (
            detail.artists.map((artist) => <ArtistRow key={artist.id} artist={artist} />)
          ) : (
            <Text style={styles.muted}>Cartel por confirmar.</Text>
          )}

          <Text style={styles.section}>Lugar</Text>
          <View style={styles.card}>
            <Text style={styles.itemTitle}>{detail.venueName ?? 'Sala por confirmar'}</Text>
            {detail.address ? <Text style={styles.muted}>{detail.address}</Text> : null}
            {detail.city ? <Text style={styles.muted}>{detail.city}</Text> : null}
          </View>

          {/* Resumen de IA arriba, reseñas debajo y botón para dejar una */}
          <EventReviews eventId={event.id} />
        </View>
      </ScrollView>
      <StatusBar style="dark" />
    </View>
  );
}

const TYPE_LABEL = { solo: 'Solista', band: 'Banda' } as const;

// Cada artista del cartel lleva a su perfil
function ArtistRow({ artist }: { artist: EventArtist }) {
  return (
    <Pressable
      style={styles.card}
      onPress={() => router.push({ pathname: '/artists/[id]', params: { id: artist.id } })}
      accessibilityRole="button"
      accessibilityLabel={`Ver perfil de ${artist.name}`}
    >
      <View style={styles.row}>
        {artist.avatar_url ? (
          <Image source={{ uri: artist.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.avatarNote}>♪</Text>
          </View>
        )}
        <View style={styles.flex}>
          <Text style={styles.itemTitle}>{artist.name}</Text>
          <Text style={styles.muted}>{TYPE_LABEL[artist.type]}</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: 32 },
  center: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cover: {
    height: 200,
    backgroundColor: colors.cover,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  // Tamaño explícito: las imágenes locales llevan por defecto su tamaño real (1200x600)
  coverImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  backButton: {
    position: 'absolute',
    top: 48,
    left: 16,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: { fontSize: 18, color: colors.text },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 8 },
  title: { fontSize: 22, fontWeight: '700', color: colors.text },
  when: { fontSize: 14, fontWeight: '600', color: colors.accent },
  muted: { fontSize: 13, color: colors.textMuted },
  priceChip: {
    alignSelf: 'flex-start',
    backgroundColor: colors.chip,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  priceText: { fontSize: 13, fontWeight: '700', color: colors.text },
  primaryButton: {
    marginTop: 8,
    backgroundColor: colors.accent,
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: { color: colors.white, fontSize: 15, fontWeight: '600' },
  section: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 16 },
  description: { fontSize: 14, color: colors.text, lineHeight: 20 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  avatarPlaceholder: { backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center' },
  avatarNote: { fontSize: 20, color: colors.accent },
  itemTitle: { fontSize: 14, fontWeight: '600', color: colors.text },
  chevron: { fontSize: 22, color: colors.textMuted },
});
