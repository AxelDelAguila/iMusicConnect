import * as Location from 'expo-location';
import { useCallback, useState } from 'react';

import type { Coordinates } from '../features/discovery/types';

export interface Place {
  label: string;
  coords: Coordinates;
}

export type SearchState = 'idle' | 'loading' | 'done' | 'error';

const MAX_RESULTS = 5;

function formatLabel(
  address: Location.LocationGeocodedAddress | undefined,
  fallback: string,
): string {
  if (!address) return fallback;
  const street = [address.street, address.streetNumber].filter(Boolean).join(' ');
  const parts = [street || address.name, address.city ?? address.subregion, address.region, address.country];
  const unique = parts.filter((part, i): part is string => !!part && parts.indexOf(part) === i);
  return unique.length > 0 ? unique.join(', ') : fallback;
}

/** Busca ciudades o direcciones con el geocodificador del sistema (sin API key). */
export function usePlaceSearch() {
  const [results, setResults] = useState<Place[]>([]);
  const [state, setState] = useState<SearchState>('idle');

  const search = useCallback(async (query: string) => {
    const text = query.trim();
    if (!text) return;
    setState('loading');
    try {
      // 1. Texto -> coordenadas.
      const found = (await Location.geocodeAsync(text)).slice(0, MAX_RESULTS);

      // 2. Coordenadas -> nombre legible, para que el usuario distinga resultados.
      const places = await Promise.all(
        found.map(async ({ latitude, longitude }) => {
          const coords = { latitude, longitude };
          try {
            const [address] = await Location.reverseGeocodeAsync(coords);
            return { label: formatLabel(address, text), coords };
          } catch {
            return { label: text, coords };
          }
        }),
      );
      setResults(places);
      setState('done');
    } catch {
      setResults([]);
      setState('error');
    }
  }, []);

  const clear = useCallback(() => {
    setResults([]);
    setState('idle');
  }, []);

  return { results, state, search, clear };
}
