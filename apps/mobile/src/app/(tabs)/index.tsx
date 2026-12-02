import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { useTabBarSpace } from '@/components/navigation/FloatingTabBar';
import { ScreenBackground } from '@/components/ScreenBackground';
import { genreLabels } from '@/constants/music-genres';
import { useArtistAvatars } from '@/features/artists/api/get-artist-avatars';
import { ArtistAvatarTile } from '@/features/artists/components/ArtistAvatarTile';
import { ARTIST_GRID_COLUMNS, padToColumns } from '@/features/artists/components/ArtistGrid';
import { ConcertCard } from '@/features/discovery/components/ConcertCard';
import { FiltersModal } from '@/features/discovery/components/FiltersModal';
import { PlaceSearchBar } from '@/features/discovery/components/PlaceSearchBar';
import { ARTIST_TYPE_OPTIONS, DEFAULT_FILTERS } from '@/features/discovery/constants';
import { dateFilterLabel, matchesDateFilter } from '@/features/discovery/date-filter';
import { useMapPoints } from '@/features/discovery/hooks/useMapPoints';
import type { Coordinates, MapFilters, MapPoint } from '@/features/discovery/types';
import { useFollows } from '@/features/follows/FollowsContext';
import { useDebounce } from '@/hooks/use-debounce';
import { useLocation } from '@/hooks/useLocation';
import type { Place } from '@/hooks/usePlaceSearch';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

// Distancia aproximada, nunca la ubicación exacta: «a unos 3 km».
function formatDistance(km: number): string {
  return `a unos ${Math.max(1, Math.round(km))} km`;
}

// Subtítulo compartido por todos los estados: fecha, géneros, tipo y radio.
function filtersSubtitle(filters: MapFilters): string {
  const typeLabel = ARTIST_TYPE_OPTIONS.find((option) => option.value === filters.artistType)?.label;
  const genreText = genreLabels(filters.genres).slice(0, 2).join(', ');
  return [
    dateFilterLabel(filters),
    genreText,
    typeLabel !== 'Todos' ? typeLabel : null,
    `Radio ${filters.radiusKm} km`,
  ]
    .filter(Boolean)
    .join(' · ');
}

// «Cerca de mí» (diseño final): ciudad, conciertos próximos y artistas dentro del radio.
// El centro puede ser un lugar buscado o el GPS (de main), así funciona incluso sin permiso.
export default function NearbyScreen() {
  const location = useLocation();
  const [filters, setFilters] = useState<MapFilters>(DEFAULT_FILTERS);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);

  const center = selectedPlace?.coords ?? location.coords;
  const blocked =
    location.status === 'denied' || location.status === 'disabled' || location.status === 'error';
  const city = selectedPlace?.label.split(',')[0] ?? location.city;

  const header = <PlaceHeader city={city} country={location.country} radiusKm={filters.radiusKm} />;
  const searchBar = <PlaceSearchBar onSelectPlace={setSelectedPlace} near={location.coords ?? undefined} />;

  if (!center) {
    return (
      <NearbyLayout header={<>{header}{searchBar}</>} subtitle={filtersSubtitle(filters)}>
        <View style={styles.message}>
          <Text style={[typography.body, styles.center]}>
            {blocked
              ? 'Activa la ubicación para ver artistas cerca de ti, o busca otro lugar.'
              : 'Buscando tu ubicación…'}
          </Text>
          {blocked ? (
            <Pressable onPress={() => void location.retry()} accessibilityRole="button">
              <Text style={styles.link}>Reintentar</Text>
            </Pressable>
          ) : (
            <ActivityIndicator color={colors.ink} />
          )}
        </View>
      </NearbyLayout>
    );
  }

  return (
    <NearbyContent
      center={center}
      header={header}
      searchBar={searchBar}
      filters={filters}
      onApplyFilters={setFilters}
    />
  );
}

// Ciudad y país grandes (diseño) y debajo qué muestra la pantalla
function PlaceHeader({
  city,
  country,
  radiusKm,
}: {
  city: string | null;
  country: string | null;
  radiusKm: number;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.place}>
        <Text style={typography.display}>{city ?? 'Cerca de ti'}</Text>
        {city && country ? <Text style={typography.displaySub}>{country}</Text> : null}
      </View>
      <Text style={typography.body}>Cerca de mí · {radiusKm} km</Text>
    </View>
  );
}

function NearbyLayout({
  header,
  subtitle,
  children,
}: {
  header: ReactNode;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={[styles.padded, styles.top]}>{header}</View>
        <View style={[styles.padded, styles.subtitleBlock]}>
          <Text style={typography.body}>{subtitle}</Text>
        </View>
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

interface NearbyContentProps {
  center: Coordinates;
  header: ReactNode;
  searchBar: ReactNode;
  filters: MapFilters;
  onApplyFilters: (filters: MapFilters) => void;
}

// El contenido solo existe cuando ya hay centro (lugar o GPS).
// Reutiliza la consulta del mapa (nearby_map_points) con tipo, texto y géneros de main.
function NearbyContent({
  center,
  header,
  searchBar,
  filters,
  onApplyFilters,
}: NearbyContentProps) {
  const tabBarSpace = useTabBarSpace();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const query = useDebounce(searchText, 300);
  const { points, status, refetch } = useMapPoints(
    center,
    filters.radiusKm,
    filters.artistType,
    query,
    filters.genres,
  );
  const { isFollowing, follow, unfollow } = useFollows();
  const [artistToUnfollow, setArtistToUnfollow] = useState<MapPoint | null>(null);
  const { showToast } = useToast();

  const artists = points.filter((point) => point.kind === 'artist');
  const events = points
    .filter((point): point is MapPoint & { startsAt: string } => point.kind === 'event' && point.startsAt !== null)
    .filter((point) => matchesDateFilter(point, filters))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const avatars = useArtistAvatars(artists.map((artist) => artist.entityId));
  const isLoading = status === 'loading' && points.length === 0;
  const showArtists = !isLoading && status !== 'error';
  const filtersActive =
    filters.artistType !== DEFAULT_FILTERS.artistType ||
    filters.radiusKm !== DEFAULT_FILTERS.radiusKm ||
    filters.dateFrom !== null ||
    filters.dateTo !== null ||
    filters.genres.length > 0;

  async function handleFollow(artist: MapPoint) {
    const result = await follow(artist.entityId);
    if (result === 'needs-login') router.push('/login');
    else if (result === 'error') showToast(`No se ha podido seguir a ${artist.name}.`);
  }

  async function handleUnfollow(artist: MapPoint) {
    const result = await unfollow(artist.entityId);
    if (result === 'error') showToast(`No se ha podido dejar de seguir a ${artist.name}.`);
  }

  function handleToggleFollow(artist: MapPoint) {
    if (isFollowing(artist.entityId)) setArtistToUnfollow(artist);
    else void handleFollow(artist);
  }

  function handleConfirmUnfollow() {
    if (artistToUnfollow) void handleUnfollow(artistToUnfollow);
    setArtistToUnfollow(null);
  }

  function renderEmptyArtists() {
    if (isLoading) return <ActivityIndicator style={styles.message} color={colors.ink} />;
    if (status === 'error') {
      return <Message text="No se han podido cargar los artistas cercanos." actionLabel="Reintentar" onAction={refetch} />;
    }
    if (searchText.trim()) {
      return <Message text={`No hay artistas que coincidan con «${searchText.trim()}» en este radio.`} />;
    }
    return <Message text={filtersActive ? 'Ningún artista cumple los filtros en este radio.' : 'No hay artistas en este radio.'} />;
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
              {searchBar}
              <View style={styles.controls}>
                <TextInput
                  style={styles.searchInput}
                  value={searchText}
                  onChangeText={setSearchText}
                  placeholder="Buscar artista por nombre"
                  placeholderTextColor={colors.ink}
                  autoCorrect={false}
                  autoCapitalize="none"
                  returnKeyType="search"
                  accessibilityLabel="Buscar artistas por nombre"
                />
                <Pressable
                  style={[styles.filterPill, filtersActive && styles.filterPillActive]}
                  onPress={() => setFiltersOpen(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Abrir filtros"
                >
                  <Text style={styles.filterPillText}>Filtros</Text>
                </Pressable>
              </View>
              <Text style={typography.body}>
                {filtersSubtitle(filters)}
                {isLoading || status === 'error'
                  ? ''
                  : ` · ${artists.length} ${artists.length === 1 ? 'artista' : 'artistas'}`}
              </Text>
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
                subtitle={[genreLabels(item.genres).join(', '), formatDistance(item.distanceKm)]
                  .filter(Boolean)
                  .join(' · ')}
                avatarUrl={avatars.data?.[item.entityId] ?? null}
                isFollowing={isFollowing(item.entityId)}
                onToggleFollow={() => handleToggleFollow(item)}
                onPress={() => router.push({ pathname: '/artists/[id]', params: { id: item.entityId } })}
              />
            ) : (
              <View style={styles.flex} />
            )
          }
        />
      </SafeAreaView>

      <ConfirmSheet
        visible={artistToUnfollow !== null}
        title={`¿Dejar de seguir a ${artistToUnfollow?.name ?? ''}?`}
        message="Dejarás de recibir avisos de sus nuevos conciertos."
        confirmLabel="Dejar de seguir"
        onConfirm={handleConfirmUnfollow}
        onCancel={() => setArtistToUnfollow(null)}
      />

      <FiltersModal
        visible={filtersOpen}
        filters={filters}
        onClose={() => setFiltersOpen(false)}
        onApply={onApplyFilters}
      />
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
  subtitleBlock: { paddingTop: 8 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    color: colors.text,
  },
  filterPill: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterPillActive: { backgroundColor: colors.accent, borderColor: colors.accent },
  filterPillText: { color: colors.text, fontWeight: '700' },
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
