import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import MapView, { Circle, type Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation, type LocationStatus } from '../../../hooks/useLocation';
import type { Place } from '../../../hooks/usePlaceSearch';
import { DEFAULT_CENTER, DEFAULT_CITY, DEFAULT_FILTERS } from '../constants';
import { matchesDateFilter } from '../date-filter';
import { useMapPoints } from '../hooks/useMapPoints';
import type { Coordinates, MapFilters, MapPoint } from '../types';
import { ArtistSheet } from './ArtistSheet';
import { EventSheet } from './EventSheet';
import { FiltersModal } from './FiltersModal';
import { MapPin } from './MapPin';
import { PlaceSearchModal } from './PlaceSearchModal';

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

// La ficha del artista ocupa la mitad de la pantalla; el mapa queda visible detrás.
const SHEET_HEIGHT_RATIO = 0.5;

export function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const currentRegion = useRef<Region | null>(null);
  const { height: windowHeight } = useWindowDimensions();
  const { coords, city, status, retry } = useLocation();

  const [filters, setFilters] = useState<MapFilters>(DEFAULT_FILTERS);
  const { artistType, radiusKm, genres } = filters;
  const filtersActive =
    artistType !== DEFAULT_FILTERS.artistType ||
    radiusKm !== DEFAULT_FILTERS.radiusKm ||
    genres.length > 0 ||
    filters.dateFrom !== null ||
    filters.dateTo !== null;

  // Lugar elegido en el buscador. Si es null, se usa el GPS.
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState<MapPoint | null>(null); // artista o evento con ficha abierta
  const [sheetClosing, setSheetClosing] = useState(false); // la ficha se está deslizando hacia abajo

  // Centro del radio: lugar buscado, o tu posición real, o la zona de ejemplo.
  const center = selectedPlace?.coords ?? coords ?? DEFAULT_CENTER;

  // Artistas y eventos de la base de datos dentro del radio y con los filtros (lo hace Supabase).
  // Géneros (y texto) se filtran en Supabase; las fechas se aplican aquí sin recargar.
  const { points: nearbyPoints, status: pointsStatus, refetch } = useMapPoints(center, radiusKm, artistType, '', genres);
  const points = useMemo(
    () => nearbyPoints.filter((point) => matchesDateFilter(point, filters)),
    [nearbyPoints, filters],
  );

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

  // Al abrir una ficha, el pin se desplaza a la mitad visible del mapa (la de arriba).
  const selectPoint = (point: MapPoint) => {
    setSheetClosing(false);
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

  // Propiedades comunes de la ficha del artista o del evento seleccionado.
  const sheetProps = selectedPoint && {
    point: selectedPoint,
    height: windowHeight * SHEET_HEIGHT_RATIO,
    closing: sheetClosing,
    onRequestClose: () => setSheetClosing(true),
    onClosed: () => {
      setSelectedPoint(null);
      setSheetClosing(false);
    },
  };

  const statusMessage = STATUS_MESSAGES[status];
  const label = selectedPlace?.label ?? (coords ? (city ?? 'Tu ubicación') : DEFAULT_CITY);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>Eventos cerca de mí</Text>
        <Pressable
          style={styles.locationPill}
          onPress={() => setSearchOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Cambiar ubicación de búsqueda"
        >
          <Text style={styles.locationText} numberOfLines={1}>
            {label} · {radiusKm} km
          </Text>
          <Text style={styles.chevron}>⌄</Text>
        </Pressable>
        {!selectedPlace && statusMessage && <Text style={styles.notice}>{statusMessage}</Text>}
        {pointsStatus === 'error' ? (
          <Pressable onPress={refetch} accessibilityRole="button">
            <Text style={styles.notice}>No se pudieron cargar los datos. Toca para reintentar.</Text>
          </Pressable>
        ) : pointsStatus === 'loading' && points.length === 0 ? (
          <Text style={styles.count}>Cargando eventos…</Text>
        ) : (
          <Text style={styles.count}>
            {points.length > 0
              ? `${points.length} ${points.length === 1 ? 'evento' : 'eventos'} en esta zona`
              : filtersActive
                ? 'Ningún evento cumple los filtros en esta zona.'
                : 'No hay eventos en esta zona todavía.'}
          </Text>
        )}
      </View>

      <View style={styles.mapWrapper}>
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
            strokeColor="rgba(66,133,244,0.6)"
            fillColor="rgba(66,133,244,0.12)"
          />
          {points.map((point) => (
            <MapPin key={point.id} point={point} onSelect={selectPoint} />
          ))}
        </MapView>

        {selectedPoint && sheetProps ? (
          <>
            {/* Capa transparente: con la ficha abierta el mapa se ve pero no se mueve, y tocarlo
                la cierra al instante (sin esperar al retraso del toque nativo del mapa). */}
            <Pressable
              style={StyleSheet.absoluteFill}
              onPressIn={() => setSheetClosing(true)}
              accessibilityRole="button"
              accessibilityLabel="Cerrar ficha"
            />
            {selectedPoint.kind === 'artist' ? (
              <ArtistSheet key={selectedPoint.id} {...sheetProps} />
            ) : (
              <EventSheet
                key={selectedPoint.id}
                {...sheetProps}
                onCancelled={() => {
                  refetch(); // el evento cancelado desaparece del mapa
                  setSheetClosing(true);
                }}
              />
            )}
          </>
        ) : (
          <>
            <Pressable
              style={[styles.roundButton, styles.filterButton]}
              onPress={() => setFiltersOpen(true)}
              accessibilityRole="button"
              accessibilityLabel="Abrir filtros"
            >
              <Text style={styles.filterText}>Filtros</Text>
              {filtersActive && <View style={styles.badge} />}
            </Pressable>
            <Pressable
              style={[styles.roundButton, styles.locateButton]}
              onPress={recenter}
              accessibilityRole="button"
              accessibilityLabel="Centrar en mi ubicación"
            >
              <Text style={styles.locateIcon}>◎</Text>
            </Pressable>
          </>
        )}
      </View>

      <PlaceSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectPlace={selectPlace}
        onUseMyLocation={recenter}
        near={coords ?? undefined}
      />
      <FiltersModal
        visible={filtersOpen}
        filters={filters}
        onClose={() => setFiltersOpen(false)}
        onApply={applyFilters}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, gap: 8 },
  logo: { fontSize: 22, fontWeight: '800', letterSpacing: 1, color: '#1F2430' },
  locationPill: {
    borderWidth: 1,
    borderColor: '#D9DCE3',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  locationText: { flex: 1, fontSize: 15, color: '#1F2430' },
  chevron: { fontSize: 16, color: '#5B6170' },
  notice: { fontSize: 12, color: '#8A6D00' },
  count: { fontSize: 12, color: '#5B6170' },
  mapWrapper: { flex: 1 },
  roundButton: {
    position: 'absolute',
    bottom: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  filterButton: { right: 16, height: 48, borderRadius: 24, paddingHorizontal: 18 },
  filterText: { fontSize: 15, fontWeight: '600', color: '#1F2430' },
  badge: {
    position: 'absolute',
    top: 6,
    right: 8,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#7B5EA7',
  },
  // Encima del botón de filtros (24 de margen + 48 de alto + 12 de separación).
  locateButton: { right: 16, bottom: 84, width: 48, height: 48, borderRadius: 24 },
  locateIcon: { fontSize: 24, color: '#7B5EA7' },
});
