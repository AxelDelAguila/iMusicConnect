import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ActivityIndicator, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { Toast, type ToastMessage } from '@/components/Toast';
import { genreLabels } from '@/constants/music-genres';
import { FiltersModal } from '@/features/discovery/components/FiltersModal';
import { PlaceSearchModal } from '@/features/discovery/components/PlaceSearchModal';
import { ARTIST_TYPE_OPTIONS, DEFAULT_FILTERS } from '@/features/discovery/constants';
import { useMapPoints } from '@/features/discovery/hooks/useMapPoints';
import type { Coordinates, MapFilters, MapPoint } from '@/features/discovery/types';
import { ArtistFollowCard } from '@/features/follows/components/ArtistFollowCard';
import { useFollows } from '@/features/follows/FollowsContext';
import { useDebounce } from '@/hooks/use-debounce';
import { useLocation } from '@/hooks/useLocation';
import type { Place } from '@/hooks/usePlaceSearch';
import { colors } from '@/theme/colors';

// Distancia aproximada, nunca la ubicación exacta: "a unos 3 km"
function formatDistance(km: number): string {
  return `a unos ${Math.max(1, Math.round(km))} km`;
}

// Subtítulo compartido por todos los estados: tipo elegido (salvo "Todos") y radio actual.
function filtersSubtitle(filters: MapFilters): string {
  const typeLabel = ARTIST_TYPE_OPTIONS.find((option) => option.value === filters.artistType)?.label;
  const labels = genreLabels(filters.genres);
  const genreText = labels.length
    ? `${labels.slice(0, 2).join(', ')}${labels.length > 2 ? ` +${labels.length - 2}` : ''} · `
    : '';
  return `${genreText}${typeLabel !== 'Todos' ? `${typeLabel} · ` : ''}Radio ${filters.radiusKm} km`;
}

// "Cerca de mí": artistas de Supabase dentro del radio, de la más cercana a la más lejana.
// El centro puede ser un lugar buscado o el GPS: así se puede usar incluso sin permiso de ubicación.
export default function NearbyScreen() {
  const location = useLocation();
  const [filters, setFilters] = useState<MapFilters>(DEFAULT_FILTERS);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [placeSearchOpen, setPlaceSearchOpen] = useState(false);

  const center = selectedPlace?.coords ?? location.coords;
  const blocked =
    location.status === 'denied' || location.status === 'disabled' || location.status === 'error';

  // "Usar mi ubicación": vuelve al GPS si está disponible; si no, vuelve a pedirlo
  // sin soltar el lugar elegido (por si el reintento falla).
  function useMyLocation() {
    if (location.coords) {
      setSelectedPlace(null);
    } else {
      void location.retry();
    }
  }

  return (
    <>
      {center ? (
        <NearbyArtists
          center={center}
          filters={filters}
          onApplyFilters={setFilters}
          placeLabel={selectedPlace?.label ?? location.city ?? 'Tu ubicación'}
          onOpenPlaceSearch={() => setPlaceSearchOpen(true)}
          onUseMyLocation={useMyLocation}
          usingPlace={selectedPlace !== null}
        />
      ) : (
        <NearbyLayout subtitle={filtersSubtitle(filters)}>
          <View style={styles.message}>
            <Text style={styles.messageText}>
              {blocked
                ? 'Activa la ubicación para ver artistas cerca de ti, o busca otro lugar.'
                : 'Buscando tu ubicación…'}
            </Text>
            <Pressable onPress={() => setPlaceSearchOpen(true)}>
              <Text style={styles.link}>Buscar en otro lugar</Text>
            </Pressable>
            {blocked ? (
              <Pressable onPress={() => void location.retry()}>
                <Text style={styles.link}>Reintentar</Text>
              </Pressable>
            ) : (
              <ActivityIndicator color={colors.accent} />
            )}
          </View>
        </NearbyLayout>
      )}

      <PlaceSearchModal
        visible={placeSearchOpen}
        onClose={() => setPlaceSearchOpen(false)}
        onSelectPlace={setSelectedPlace}
        onUseMyLocation={useMyLocation}
        near={location.coords ?? undefined}
      />
    </>
  );
}

// Título y subtítulo comunes a todos los estados de la pantalla
function NearbyLayout({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={[styles.header, styles.headerAlone]}>
        <Text style={styles.title}>Cerca de mí</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {children}
    </SafeAreaView>
  );
}

interface NearbyArtistsProps {
  center: Coordinates;
  filters: MapFilters;
  onApplyFilters: (filters: MapFilters) => void;
  placeLabel: string;
  onOpenPlaceSearch: () => void;
  onUseMyLocation: () => void;
  usingPlace: boolean;
}

// La lista solo existe cuando hay un centro (lugar o GPS): nunca se busca alrededor de un punto inventado.
// Reutiliza la consulta del mapa (nearby_map_points).
function NearbyArtists({
  center,
  filters,
  onApplyFilters,
  placeLabel,
  onOpenPlaceSearch,
  onUseMyLocation,
  usingPlace,
}: NearbyArtistsProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  // El texto se debouncea para no lanzar una RPC por tecla; el hook filtra en la BD.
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
  // Artista que se va a dejar de seguir (null = panel cerrado)
  const [artistToUnfollow, setArtistToUnfollow] = useState<MapPoint | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // La consulta devuelve artistas y eventos ya ordenados por distancia: aquí solo artistas
  const artists = points.filter((point) => point.kind === 'artist');
  const isLoading = status === 'loading' && artists.length === 0;

  // Pastilla marcada cuando hay algo distinto de los valores por defecto
  const filtersActive =
    filters.artistType !== DEFAULT_FILTERS.artistType ||
    filters.radiusKm !== DEFAULT_FILTERS.radiusKm ||
    filters.genres.length > 0;

  // La tarjeta pasa a "Siguiendo" al instante (PA Seguir desde resultados o un evento)
  async function handleFollow(artist: MapPoint) {
    setToast(null);
    const result = await follow(artist.entityId);
    if (result === 'needs-login') {
      router.push('/login');
    } else if (result === 'error') {
      // El botón ya ha vuelto a "Seguir" (PA Error al seguir)
      setToast({
        message: `No se ha podido seguir a ${artist.name}.`,
        actionLabel: 'Reintentar',
        onAction: () => void handleFollow(artist),
        variant: 'error',
      });
    }
  }

  async function handleUnfollow(artist: MapPoint) {
    setToast(null);
    const result = await unfollow(artist.entityId);
    if (result === 'error') {
      setToast({
        message: `No se ha podido dejar de seguir a ${artist.name}.`,
        actionLabel: 'Reintentar',
        onAction: () => void handleUnfollow(artist),
        variant: 'error',
      });
    }
  }

  // Seguir directamente; para dejar de seguir se pide confirmación (PA Dejar de seguir)
  function handleToggleFollow(artist: MapPoint) {
    if (isFollowing(artist.entityId)) {
      setArtistToUnfollow(artist);
    } else {
      void handleFollow(artist);
    }
  }

  function handleConfirmUnfollow() {
    if (artistToUnfollow) {
      void handleUnfollow(artistToUnfollow);
    }
    setArtistToUnfollow(null);
  }

  function renderEmpty() {
    if (isLoading) {
      return <ActivityIndicator style={styles.message} color={colors.accent} />;
    }
    if (status === 'error') {
      return (
        <View style={styles.message}>
          <Text style={styles.messageText}>No se han podido cargar los artistas cercanos.</Text>
          <Pressable onPress={refetch}>
            <Text style={styles.link}>Reintentar</Text>
          </Pressable>
        </View>
      );
    }
    if (searchText.trim()) {
      return (
        <Text style={[styles.message, styles.messageText]}>
          No hay artistas que coincidan con «{searchText.trim()}» en este radio.
        </Text>
      );
    }
    return (
      <Text style={[styles.message, styles.messageText]}>
        {filtersActive ? 'Ningún artista cumple los filtros en este radio.' : 'No hay artistas en este radio.'}
      </Text>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={isLoading ? [] : artists}
        keyExtractor={(artist) => artist.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>Cerca de mí</Text>
              <Pressable
                style={[styles.filterPill, filtersActive && styles.filterPillActive]}
                onPress={() => setFiltersOpen(true)}
                accessibilityRole="button"
                accessibilityLabel="Abrir filtros"
              >
                <Text style={[styles.filterPillText, filtersActive && styles.filterPillTextActive]}>
                  Filtros
                </Text>
              </Pressable>
            </View>
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Buscar artista por nombre"
                placeholderTextColor={colors.textMuted}
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                accessibilityLabel="Buscar artistas por nombre"
              />
              {searchText.length > 0 && (
                <Pressable
                  onPress={() => setSearchText('')}
                  accessibilityRole="button"
                  accessibilityLabel="Limpiar búsqueda"
                >
                  <Text style={styles.clearSearch}>✕</Text>
                </Pressable>
              )}
            </View>
            <View style={styles.placeRow}>
              <Pressable
                style={styles.placePill}
                onPress={onOpenPlaceSearch}
                accessibilityRole="button"
                accessibilityLabel="Cambiar lugar de búsqueda"
              >
                <Text style={styles.placeIcon}>{usingPlace ? '📍' : '◎'}</Text>
                <Text style={styles.placePillText} numberOfLines={1}>
                  {placeLabel}
                </Text>
                <Text style={styles.placeChevron}>⌄</Text>
              </Pressable>
              {usingPlace && (
                <Pressable onPress={onUseMyLocation} accessibilityRole="button">
                  <Text style={styles.link}>Mi ubicación</Text>
                </Pressable>
              )}
            </View>
            <Text style={styles.subtitle}>
              {filtersSubtitle(filters)}
              {isLoading || status === 'error'
                ? ''
                : ` · ${artists.length} ${artists.length === 1 ? 'artista' : 'artistas'}`}
            </Text>
          </View>
        }
        ListEmptyComponent={renderEmpty()}
        renderItem={({ item }) => (
          <ArtistFollowCard
            name={item.name}
            info={[item.subtitle, genreLabels(item.genres).join(', '), formatDistance(item.distanceKm)]
              .filter(Boolean)
              .join(' · ')}
            isFollowing={isFollowing(item.entityId)}
            onToggleFollow={() => handleToggleFollow(item)}
            onPress={() => router.push({ pathname: '/artists/[id]', params: { id: item.entityId } })}
          />
        )}
      />

      <View style={styles.toastContainer}>
        <Toast
          visible={toast !== null}
          message={toast?.message ?? ''}
          actionLabel={toast?.actionLabel}
          onAction={toast?.onAction}
          variant={toast?.variant}
          onHide={() => setToast(null)}
        />
      </View>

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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: 20,
    gap: 10,
  },
  header: {
    gap: 4,
    marginBottom: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  clearSearch: {
    fontSize: 16,
    color: colors.textMuted,
    paddingHorizontal: 4,
  },
  placeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  placePill: {
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  placeIcon: {
    fontSize: 14,
    color: colors.accent,
  },
  placePillText: {
    flexShrink: 1,
    fontSize: 13,
    color: colors.text,
  },
  placeChevron: {
    fontSize: 16,
    color: colors.textMuted,
  },
  filterPill: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  filterPillActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  filterPillText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  filterPillTextActive: {
    color: colors.white,
  },
  headerAlone: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    fontFamily: Platform.select({ ios: 'Georgia', default: 'serif' }),
  },
  subtitle: {
    fontSize: 13,
    color: colors.textMuted,
  },
  message: {
    marginTop: 32,
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 20,
  },
  messageText: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  link: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
  // Flota encima de la lista, justo por encima de la barra de pestañas
  toastContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
  },
});
