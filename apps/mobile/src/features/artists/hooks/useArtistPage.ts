import { useCallback, useEffect, useState } from 'react';

import { fetchArtistDetail, type ArtistDetail } from '@/features/discovery/artist-api';

// Estados de la pantalla de perfil:
// - 'unavailable': el artista no existe o el enlace no es válido (PA Perfil de artista no disponible)
// - 'error': fallo de conexión o del servidor (PA Error de carga del perfil)
export type ArtistPageStatus = 'loading' | 'ready' | 'unavailable' | 'error';

// Códigos de PostgREST/Postgres que significan "ese artista no existe":
// PGRST116 = .single() sin filas; 22P02 = el id no tiene formato de UUID (enlace roto)
const NOT_FOUND_CODES = ['PGRST116', '22P02'];

function isNotFound(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  return code !== undefined && NOT_FOUND_CODES.includes(code);
}

// Carga el perfil completo (datos, valoraciones y próximos eventos) reutilizando
// fetchArtistDetail del mapa, y distingue "no disponible" de "error de carga".
export function useArtistPage(artistId: string | undefined) {
  const [detail, setDetail] = useState<ArtistDetail | null>(null);
  const [status, setStatus] = useState<ArtistPageStatus>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!artistId) {
      return;
    }
    let cancelled = false;
    setStatus('loading');
    fetchArtistDetail(artistId)
      .then((result) => {
        if (cancelled) return;
        setDetail(result);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setDetail(null);
        setStatus(isNotFound(error) ? 'unavailable' : 'error');
      });
    return () => {
      cancelled = true;
    };
  }, [artistId, attempt]);

  // Botón "Reintentar"
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  // Recarga en segundo plano (p. ej. al volver de «Editar perfil»), sin pasar por 'loading'
  const refresh = useCallback(() => {
    if (!artistId) return;
    fetchArtistDetail(artistId)
      .then(setDetail)
      .catch(() => undefined);
  }, [artistId]);

  return { detail, status, retry, refresh };
}
