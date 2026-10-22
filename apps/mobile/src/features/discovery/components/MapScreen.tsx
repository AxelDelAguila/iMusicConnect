import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Circle, type Region } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLocation, type LocationStatus } from '../../../hooks/useLocation';
import type { Place } from '../../../hooks/usePlaceSearch';
import { distanceKm } from '../../../utils/geo';
import {
  DEFAULT_CENTER,
  DEFAULT_CITY,
  DEFAULT_RADIUS_KM,
  MOCK_POINTS,
} from '../mock-data';
import type { Coordinates } from '../types';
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

export function MapScreen() {
  const mapRef = useRef<MapView>(null);
  const { coords, city, status, retry } = useLocation();
  const [radiusKm, setRadiusKm] = useState(DEFAULT_RADIUS_KM);

  // Lugar elegido en el buscador. Si es null, se usa el GPS.
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Centro del radio: lugar buscado, o tu posición real, o la zona de ejemplo.
  const center = selectedPlace?.coords ?? coords ?? DEFAULT_CENTER;

  // Solo se muestra lo que cae dentro del radio.
  const visiblePoints = useMemo(
    () => MOCK_POINTS.filter((p) => distanceKm(center, p) <= radiusKm),
    [center, radiusKm],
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
    mapRef.current?.animateToRegion(regionForRadius(place.coords, radiusKm), 600);
  };

  const changeRadius = (km: number) => {
    setRadiusKm(km);
    mapRef.current?.animateToRegion(regionForRadius(center, km), 400); // ajusta el zoom al nuevo radio
  };

  const recenter = () => {
    setSelectedPlace(null);
    if (coords) {
      mapRef.current?.animateToRegion(regionForRadius(coords, radiusKm), 400);
    } else {
      void retry(); // sin GPS: vuelve a pedir permiso / ubicación
    }
  };

  const statusMessage = STATUS_MESSAGES[status];
  const label = selectedPlace?.label ?? (coords ? (city ?? 'Tu ubicación') : DEFAULT_CITY);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.logo}>RADIO</Text>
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
        {(status === 'granted' || selectedPlace) && (
          <Text style={styles.count}>
            {visiblePoints.length > 0
              ? `${visiblePoints.length} artistas y eventos en esta zona`
              : 'No hay artistas ni eventos en esta zona todavía.'}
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
        >
          <Circle
            center={center}
            radius={radiusKm * 1000}
            strokeColor="rgba(66,133,244,0.6)"
            fillColor="rgba(66,133,244,0.12)"
          />
          {visiblePoints.map((point) => (
            <MapPin key={point.id} point={point} />
          ))}
        </MapView>

        <Pressable
          style={styles.locateButton}
          onPress={recenter}
          accessibilityRole="button"
          accessibilityLabel="Centrar en mi ubicación"
        >
          <Text style={styles.locateIcon}>◎</Text>
        </Pressable>
      </View>

      <PlaceSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectPlace={selectPlace}
        radiusKm={radiusKm}
        onChangeRadius={changeRadius}
        onUseMyLocation={recenter}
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
  locateButton: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  locateIcon: { fontSize: 24, color: '#7B5EA7' },
});
