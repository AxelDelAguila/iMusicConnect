import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTabBarSpace } from '@/components/navigation/FloatingTabBar';
import { ScreenBackground } from '@/components/ScreenBackground';
import { useArtistAvatars } from '@/features/artists/api/get-artist-avatars';
import { ArtistAvatarTile } from '@/features/artists/components/ArtistAvatarTile';
import { ARTIST_GRID_COLUMNS, padToColumns } from '@/features/artists/components/ArtistGrid';
import { ConcertCard } from '@/features/discovery/components/ConcertCard';
import { DEFAULT_RADIUS_KM } from '@/features/discovery/constants';
import { useMapPoints } from '@/features/discovery/hooks/useMapPoints';
import type { Coordinates, MapPoint } from '@/features/discovery/types';
import { useLocation } from '@/hooks/useLocation';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

// "Cerca de mí" (diseño final): ciudad, conciertos próximos y artistas dentro del radio.
// Necesita la ubicación del usuario: mientras llega se muestra la carga.
export default function NearbyScreen() {
  const location = useLocation();
  const header = <PlaceHeader city={location.city} country={location.country} />;

  // Permiso denegado, ubicación desactivada o error: esperar no lo arregla, se pide activarla
  if (location.status === 'denied' || location.status === 'disabled' || location.status === 'error') {
    return (
      <NearbyLayout header={header}>
        <Message text="Activa la ubicación para ver artistas cerca de ti." actionLabel="Reintentar" onAction={() => void location.retry()} />
      </NearbyLayout>
    );
  }

  if (!location.coords) {
    return (
      <NearbyLayout header={header}>
        <ActivityIndicator style={styles.message} color={colors.ink} />
      </NearbyLayout>
    );
  }

  return <NearbyContent center={location.coords} header={header} />;
}

// Ciudad y país grandes (diseño) y debajo qué muestra la pantalla
function PlaceHeader({ city, country }: { city: string | null; country: string | null }) {
  return (
    <View style={styles.header}>
      <View style={styles.place}>
        <Text style={typography.display}>{city ?? 'Cerca de ti'}</Text>
        {city && country ? <Text style={typography.displaySub}>{country}</Text> : null}
      </View>
      <Text style={typography.body}>Cerca de mí · {DEFAULT_RADIUS_KM} km</Text>
    </View>
  );
}

function NearbyLayout({ header, children }: { header: ReactNode; children: ReactNode }) {
  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={[styles.padded, styles.top]}>{header}</View>
        {children}
      </SafeAreaView>
    </ScreenBackground>
  );
}

function Message({ text, actionLabel, onAction }: { text: string; actionLabel?: string; onAction?: () => void }) {
  return (
    <View style={styles.message}>
      <Text style={[typography.body, styles.center]}>{text}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} accessibilityRole="button">
          <Text style={styles.link}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// El contenido solo existe cuando ya hay ubicación: así no se busca alrededor de un punto inventado.
// Reutiliza la consulta del mapa (nearby_map_points), que ya viene ordenada por distancia.
function NearbyContent({ center, header }: { center: Coordinates; header: ReactNode }) {
  const { points, status, refetch } = useMapPoints(center, DEFAULT_RADIUS_KM);
  const tabBarSpace = useTabBarSpace();

  const artists = points.filter((point) => point.kind === 'artist');
  const events = points
    .filter((point): point is MapPoint & { startsAt: string } => point.kind === 'event' && point.startsAt !== null)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const avatars = useArtistAvatars(artists.map((artist) => artist.entityId));
  const isLoading = status === 'loading' && points.length === 0;
  const showArtists = !isLoading && status !== 'error';

  function renderEmptyArtists() {
    if (isLoading) return <ActivityIndicator style={styles.message} color={colors.ink} />;
    if (status === 'error') {
      return <Message text="No se han podido cargar los artistas cercanos." actionLabel="Reintentar" onAction={refetch} />;
    }
    return <Message text="No hay artistas en este radio." />;
  }

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <FlatList
          data={showArtists ? padToColumns(artists) : []}
          keyExtractor={(artist, index) => artist?.id ?? `hueco-${index}`}
          numColumns={ARTIST_GRID_COLUMNS}
          columnWrapperStyle={styles.row}
          contentContainerStyle={[styles.padded, styles.list, { paddingBottom: tabBarSpace }]}
          ListHeaderComponent={
            <View style={styles.sections}>
              {header}

              <Text style={typography.sectionTitle}>Eventos</Text>
              {isLoading || status === 'error' ? null : events.length === 0 ? (
                <Text style={typography.body}>No hay conciertos próximos en este radio.</Text>
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.bleed}
                  contentContainerStyle={styles.events}
                >
                  {events.map((event) => (
                    <ConcertCard
                      key={event.id}
                      title={event.name}
                      startsAt={event.startsAt}
                      onPress={() => router.push({ pathname: '/events/[id]', params: { id: event.entityId } })}
                    />
                  ))}
                </ScrollView>
              )}

              <Text style={typography.sectionTitle}>Artistas</Text>
            </View>
          }
          ListEmptyComponent={renderEmptyArtists()}
          renderItem={({ item }) =>
            item ? (
              <ArtistAvatarTile
                name={item.name}
                avatarUrl={avatars.data?.[item.entityId] ?? null}
                onPress={() => router.push({ pathname: '/artists/[id]', params: { id: item.entityId } })}
              />
            ) : (
              <View style={styles.flex} />
            )
          }
        />
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { paddingHorizontal: 16 },
  top: { paddingTop: 16 },
  list: { paddingTop: 16, gap: 24 },
  sections: { gap: 24 },
  header: { gap: 8 },
  place: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  // El carrusel llega hasta los bordes de la pantalla
  bleed: { marginHorizontal: -16 },
  events: {
    paddingHorizontal: 16,
    gap: 16,
  },
  row: { gap: 24 },
  message: {
    marginTop: 32,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  center: { textAlign: 'center' },
  link: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
