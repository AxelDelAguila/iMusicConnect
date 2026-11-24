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
  const [country, setCountry] = useState<string | null>(null);
  const [status, setStatus] = useState<LocationStatus>('loading');
  const subscription = useRef<Location.LocationSubscription | null>(null);
  const geocoded = useRef(false);

  const start = useCallback(async () => {
    try {
      setStatus('loading');

     
      const { status: permission } = await Location.requestForegroundPermissionsAsync();
      if (permission !== 'granted') {
        setStatus('denied');
        return;
      }

     
      if (!(await Location.hasServicesEnabledAsync())) {
        setStatus('disabled');
        return;
      }

      
      const first = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setCoords(toCoords(first));
      setStatus('granted');

      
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
    return () => subscription.current?.remove(); 
  }, [start]);

 
  useEffect(() => {
    if (!coords || geocoded.current) return;
    geocoded.current = true;
    Location.reverseGeocodeAsync(coords)
      .then(([place]) => {
        setCity(place?.city ?? place?.subregion ?? place?.region ?? null);
        setCountry(place?.country ?? null);
      })
      .catch(() => {
        setCity(null);
        setCountry(null);
      });
  }, [coords]);

  return { coords, city, country, status, retry: start };
}
