import * as Location from 'expo-location';
import { useCallback, useRef, useState } from 'react';

import type { Coordinates } from '../features/discovery/types';

export interface Place {
  label: string;
  coords: Coordinates;
}

export type SearchState = 'idle' | 'loading' | 'done' | 'error';

const MAX_RESULTS = 5;

// Photon (komoot, datos de OpenStreetMap): autocompletado sin clave que entiende
// texto a medias ("Madr" → Madrid). El geocodificador del móvil no sirve para
// sugerencias mientras se escribe: necesita el nombre completo y limita peticiones.
const PHOTON_URL = 'https://photon.komoot.io/api/';

interface PhotonFeature {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    street?: string;
    housenumber?: string;
    city?: string;
    county?: string;
    state?: string;
    country?: string;
  };
}

function uniqueJoin(parts: (string | null | undefined)[]): string {
  return parts.filter((part, i): part is string => !!part && parts.indexOf(part) === i).join(', ');
}

function formatLabel(
  address: Location.LocationGeocodedAddress | undefined,
  fallback: string,
): string {
  if (!address) return fallback;
  const street = [address.street, address.streetNumber].filter(Boolean).join(' ');
  const label = uniqueJoin([street || address.name, address.city ?? address.subregion, address.region, address.country]);
  return label || fallback;
}

async function searchPhoton(text: string, near: Coordinates | undefined, signal: AbortSignal): Promise<Place[]> {
  // Con lat/lon, Photon prioriza los resultados cercanos (Madrid antes que Madré, en Francia).
  const bias = near ? `&lat=${near.latitude}&lon=${near.longitude}` : '';
  const url = `${PHOTON_URL}?q=${encodeURIComponent(text)}&limit=${MAX_RESULTS}${bias}`;
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Photon ${response.status}`);
  const { features } = (await response.json()) as { features: PhotonFeature[] };

  const places = features.map(({ geometry, properties: p }) => {
    const street = [p.street, p.housenumber].filter(Boolean).join(' ');
    const [longitude, latitude] = geometry.coordinates;
    return {
      label: uniqueJoin([p.name ?? street, p.city ?? p.county, p.state, p.country]) || text,
      coords: { latitude, longitude },
    };
  });
  // Photon devuelve a veces el mismo sitio dos veces (p. ej. ciudad y municipio).
  return places.filter((place, i) => places.findIndex((other) => other.label === place.label) === i);
}

async function searchDevice(text: string): Promise<Place[]> {
  const found = (await Location.geocodeAsync(text)).slice(0, MAX_RESULTS);
  return Promise.all(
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
}

export function usePlaceSearch() {
  const [results, setResults] = useState<Place[]>([]);
  const [state, setState] = useState<SearchState>('idle');
  // Solo vale la respuesta de la última búsqueda: al escribir rápido se cancelan las anteriores.
  const controllerRef = useRef<AbortController | null>(null);

  const search = useCallback(async (query: string, near?: Coordinates) => {
    const text = query.trim();
    if (!text) return;
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    setState('loading');
    try {
      let places: Place[];
      try {
        places = await searchPhoton(text, near, controller.signal);
      } catch (error) {
        if (controller.signal.aborted) return;
        console.warn('Photon no disponible, se usa el geocodificador del móvil', error);
        places = await searchDevice(text);
      }
      if (controller.signal.aborted) return;
      setResults(places);
      setState('done');
    } catch {
      if (controller.signal.aborted) return;
      setResults([]);
      setState('error');
    }
  }, []);

  const clear = useCallback(() => {
    controllerRef.current?.abort();
    setResults([]);
    setState('idle');
  }, []);

  return { results, state, search, clear };
}
