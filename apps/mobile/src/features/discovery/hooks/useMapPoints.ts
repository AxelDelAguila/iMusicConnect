import { useCallback, useEffect, useState } from 'react';

import { fetchNearbyMapPoints } from '../api';
import type { ArtistTypeFilter, Coordinates, MapPoint } from '../types';

export type MapPointsStatus = 'loading' | 'success' | 'error';

const DEBOUNCE_MS = 300;

export function useMapPoints(
  center: Coordinates,
  radiusKm: number,
  artistType: ArtistTypeFilter = 'all',
  query = '',
  genres: string[] = [],
) {
  const [points, setPoints] = useState<MapPoint[]>([]);
  const [status, setStatus] = useState<MapPointsStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  const { latitude, longitude } = center;
  // Un array nuevo en cada render provocaría refetchs infinitos: dependemos de su contenido.
  const genreKey = genres.join('|');

  useEffect(() => {
    let cancelled = false;
    setStatus('loading');

    // Pequeña espera para no lanzar una consulta por cada cambio rápido (p. ej. al pulsar radios).
    const timer = setTimeout(() => {
      const selectedGenres = genreKey ? genreKey.split('|') : [];
      fetchNearbyMapPoints({ latitude, longitude }, radiusKm, artistType, query, selectedGenres)
        .then((result) => {
          if (cancelled) return;
          setPoints(result);
          setStatus('success');
        })
        .catch(() => {
          if (!cancelled) setStatus('error'); // se conservan los puntos anteriores
        });
    }, DEBOUNCE_MS);

    return () => {
      cancelled = true; // descarta respuestas de consultas ya obsoletas
      clearTimeout(timer);
    };
  }, [latitude, longitude, radiusKm, artistType, query, genreKey, attempt]);

  const refetch = useCallback(() => setAttempt((n) => n + 1), []);

  return { points, status, refetch };
}
