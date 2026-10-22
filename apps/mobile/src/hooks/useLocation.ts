import * as Location from 'expo-location';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Coordinates } from '../features/discovery/types';

export type LocationStatus =
  | 'loading' // pidiendo permiso / esperando el primer fix
  | 'granted' // tenemos posición
  | 'denied' // el usuario rechazó el permiso
  | 'disabled' // el GPS del teléfono está apagado
  | 'error';

function toCoords(position: Location.LocationObject): Coordinates {
  return { latitude: position.coords.latitude, longitude: position.coords.longitude };
}

export function useLocation() {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [city, setCity] = useState<string | null>(null);
  const [status, setStatus] = useState<LocationStatus>('loading');
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const geocoded = useRef(false);

  const start = useCallback(async () => {
    try {
      setStatus('loading');

      // 1. Permiso en tiempo de ejecución.
      const { status: permission } = await Location.requestForegroundPermissionsAsync();
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }

      // 2. ¿Está encendido el GPS / servicios de ubicación del teléfono?
      if (!(await Location.hasServicesEnabledAsync())) {
        setStatus('disabled');
        return;
      }

      // 3. Primera posición, rápida, para pintar el mapa cuanto antes.
      const first = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords(toCoords(first));
      setStatus('granted');

      // 4. Seguimiento: actualiza si te mueves más de 100 m.
      subscription.current?.remove();
      subscription.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 100 },
        (position) => setCoords(toCoords(position)),
      );
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void start();
    return () => subscription.current?.remove(); // al salir de la pantalla, deja de usar el GPS
  }, [start]);

  // 5. Nombre de la ciudad (solo con la primera posición).
  useEffect(() => {
    if (!coords || geocoded.current) return;
    geocoded.current = true;
    Location.reverseGeocodeAsync(coords)
      .then(([place]) => setCity(place?.city ?? place?.subregion ?? place?.region ?? null))
      .catch(() => setCity(null));
  }, [coords]);

  return { coords, city, status, retry: start };
}
