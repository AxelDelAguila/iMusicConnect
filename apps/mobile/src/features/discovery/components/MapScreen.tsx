import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, type Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LocateIcon } from '@/components/icons/UiIcons';
import { useTabBarSpace } from '@/components/navigation/FloatingTabBar';
import { ScreenBackground } from '@/components/ScreenBackground';
import { PillButton } from '@/components/ui/PillButton';
import { genreLabel } from '@/features/genres/genres';
import { useLocation, type LocationStatus } from '@/hooks/useLocation';
import type { Place } from '@/hooks/usePlaceSearch';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { DEFAULT_CENTER, DEFAULT_CITY, DEFAULT_FILTERS } from '../constants';
import { dateFilterLabel, matchesDateFilter } from '../date-filter';
import { matchesGenres, useEventGenres } from '../hooks/useEventGenres';
import { useMapPoints } from '../hooks/useMapPoints';
import type { Coordinates, MapFilters, MapPoint } from '../types';
import { EventSheet } from './EventSheet';
import { FiltersModal } from './FiltersModal';
import { MapPin } from './MapPin';
import { PlaceSearchBar } from './PlaceSearchBar';

// Delta aproximado para que el radio quede visible con margen (1° ≈ 111 km).
function regionForRadius(center: Coordinates, radiusKm: number): Region {
  const delta = (radiusKm * 2.6) / 111;
  return { ...center, latitudeDelta: delta, longitudeDelta: delta };
}

const STATUS_MESSAGES: Partial<Record<LocationStatus, string>> = {
  loading: 'Buscando tu ubicación…',
  denied: 'Sin permiso de ubicación. Mostrando una zona de ejemplo.',
  disabled: 'El GPS está desactivado. Mostrando una zona de ejemplo.',
  error: 'No se pudo obtener tu ubicación. Mostrando una zona de ejemplo.',
};

// «25km  •  2 meses  •  Hip hop  •  Soul»
function filtersSummary(filters: MapFilters): string {
  return [`${filters.radiusKm}km`, dateFilterLabel(filters), ...filters.genres.map(genreLabel)].filter(Boolean).join('  •  ');
}

// Mapa (diseño final): buscador, ciudad con el resumen de filtros y conciertos como pines.
export function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const currentRegion = useRef<Region | null>(null);
  const tabBarSpace = useTabBarSpace();
  const { coords, city, status, retry } = useLocation();

  const [filters, setFilters] = useState<MapFilters>(DEFAULT_FILTERS);
  const { radiusKm } = filters;
  const filtersActive =
    radiusKm !== DEFAULT_FILTERS.radiusKm || filters.dateFrom !== null || filters.genres.length > 0;

  // Lugar elegido en el buscador. Si es null, se usa el GPS.
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null); // concierto con ficha abierta

  // Centro del radio: lugar buscado, o tu posición real, o la zona de ejemplo.
  const center = selectedPlace?.coords ?? coords ?? DEFAULT_CENTER;

  // Artistas y eventos de la base de datos dentro del radio (lo hace Supabase). En el mapa solo eventos.
  const { points: nearbyPoints, status: pointsStatus, refetch } = useMapPoints(center, radiusKm);
  const events = useMemo(() => nearbyPoints.filter((point) => point.kind === 'event'), [nearbyPoints]);
  // Los géneros solo se piden si se filtra por ellos
  const genres = useEventGenres(
    events.map((event) => event.entityId),
    filters.genres.length > 0,
  );
  // Fechas y géneros se filtran aquí, sin volver a consultar el radio
  const points = useMemo(
    () =>
      events.filter(
        (point) =>
          matchesDateFilter(point, filters) && matchesGenres(genres.data?.[point.entityId], filters.genres),
      ),
    [events, filters, genres.data],
  );
  const loadingPoints =
    (pointsStatus === 'loading' && events.length === 0) || (filters.genres.length > 0 && genres.isLoading);

  // La primera vez que llega el GPS, la cámara vuela a tu posición.
  const hasCentered = useRef(false);
  useEffect(() => {
    if (coords && !hasCentered.current && !selectedPlace) {
      hasCentered.current = true;
      mapRef.current?.animateToRegion(regionForRadius(coords, radiusKm), 600);
    }
  }, [coords, radiusKm, selectedPlace]);

  const selectPlace = (place: Place) => {
    hasCentered.current = true; // no dejes que el GPS te saque de aquí
    setSelectedPlace(place);
    setSelectedPoint(null);
    mapRef.current?.animateToRegion(regionForRadius(place.coords, radiusKm), 600);
  };

  const applyFilters = (next: MapFilters) => {
    setFilters(next);
    setSelectedPoint(null);
    if (next.radiusKm !== radiusKm) {
      mapRef.current?.animateToRegion(regionForRadius(center, next.radiusKm), 400); // ajusta el zoom
    }
  };

  const recenter = () => {
    setSelectedPlace(null);
    if (coords) {
      mapRef.current?.animateToRegion(regionForRadius(coords, radiusKm), 400);
    } else {
      void retry(); // sin GPS: vuelve a pedir permiso / ubicación
    }
  };

  // Al abrir la ficha, el pin se desplaza a la mitad visible del mapa (la de arriba).
  const selectPoint = (point: MapPoint) => {
    setSelectedPoint(point);
    const region = currentRegion.current ?? regionForRadius(center, radiusKm);
    mapRef.current?.animateToRegion(
      {
        ...region,
        latitude: point.latitude - region.latitudeDelta * 0.22,
        longitude: point.longitude,
      },
      400,
    );
  };

  const statusMessage = selectedPlace ? null : STATUS_MESSAGES[status];
  // Del lugar buscado se muestra solo el primer trozo («Alicante, Comunidad Valenciana…» → «Alicante»)
  const placeName = selectedPlace?.label.split(',')[0] ?? (coords ? (city ?? 'Tu ubicación') : DEFAULT_CITY);

  let countLabel: string;
  if (loadingPoints) countLabel = 'Cargando…';
  else if (points.length > 0) countLabel = `${points.length} ${points.length === 1 ? 'evento' : 'eventos'}`;
  else countLabel = filtersActive ? 'Ningún evento con estos filtros' : 'Sin eventos';

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <View style={styles.header}>
          <PlaceSearchBar onSelectPlace={selectPlace} near={coords ?? undefined} />
          <View style={styles.data}>
            <Text style={typography.display} numberOfLines={1}>
              {placeName}
            </Text>
            <View style={styles.summary}>
              <Text style={[typography.bodyLarge, styles.flex]}>{filtersSummary(filters)}</Text>
              <Text style={typography.bodyLarge}>{countLabel}</Text>
            </View>
            {statusMessage ? <Text style={typography.body}>{statusMessage}</Text> : null}
            {pointsStatus === 'error' || genres.isError ? (
              <Pressable onPress={pointsStatus === 'error' ? refetch : () => void genres.refetch()} accessibilityRole="button">
                <Text style={[typography.body, styles.link]}>No se pudieron cargar los eventos. Toca para reintentar.</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <View style={styles.flex}>
          <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFill}
            initialRegion={regionForRadius(DEFAULT_CENTER, radiusKm)}
            showsUserLocation={status === 'granted'}
            showsMyLocationButton={false}
            onRegionChangeComplete={(region) => {
              currentRegion.current = region;
            }}
          >
            <Circle
              center={center}
              radius={radiusKm * 1000}
              strokeColor={colors.brand02}
              fillColor="rgba(225, 143, 66, 0.12)"
            />
            {points.map((point) => (
              <MapPin key={point.id} point={point} onSelect={selectPoint} />
            ))}
          </MapView>

          {/* «botones flotantes»: encima de la barra de navegación, alineados a la derecha */}
          <View style={[styles.floating, { bottom: tabBarSpace + 8 }]} pointerEvents="box-none">
            <Pressable
              style={styles.locate}
              onPress={recenter}
              accessibilityRole="button"
              accessibilityLabel="Centrar en mi ubicación"
            >
              <LocateIcon />
            </Pressable>
            <PillButton label="Filtros" floating onPress={() => setFiltersOpen(true)} />
          </View>
        </View>
      </SafeAreaView>

      <EventSheet point={selectedPoint} onClose={() => setSelectedPoint(null)} />
      <FiltersModal
        visible={filtersOpen}
        filters={filters}
        onClose={() => setFiltersOpen(false)}
        onApply={applyFilters}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  // «header mapa»: buscador y datos, sobre el degradado
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    gap: 24,
    zIndex: 10, // el desplegable del buscador queda por encima del mapa
  },
  data: { gap: 8 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  link: { textDecorationLine: 'underline' },
  floating: {
    position: 'absolute',
    right: 16,
    alignItems: 'flex-end',
    gap: 24,
  },
  // «volver ubicación»: círculo blanco de 42 con «sombra flotante»
  locate: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
