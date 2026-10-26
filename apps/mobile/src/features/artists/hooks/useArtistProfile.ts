import { useCallback, useEffect, useState } from 'react';
import type { ArtistDetailDTO } from '@imusicconnect/shared';
import { artistsService } from '../services/artistsService';

interface UseArtistProfileResult {
  artist: ArtistDetailDTO | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void; // Reintenta la carga tras un error
}

// Hook que consulta el perfil de un artista y mantiene los estados
// de carga y error para que la pantalla solo tenga que renderizarlos.
export function useArtistProfile(artistId: string | undefined): UseArtistProfileResult {
  const [artist, setArtist] = useState<ArtistDetailDTO | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Incrementar esta clave vuelve a disparar el useEffect de abajo (botón "reintentar")
  const [refreshKey, setRefreshKey] = useState(0);
  const refetch = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    // Sin id (parámetro de ruta aún sin resolver) no hay nada que pedir
    if (!artistId) {
      setArtist(null);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Flag de cancelación: si el componente desmonta o cambia el artista
    // a mitad de la petición, evitamos actualizar estados de un montaje muerto.
    let cancelled = false;

    async function loadProfile() {
      setIsLoading(true);
      setError(null);

      const id = artistId; // duplicado para el lint de dependencias (no cambia en este efecto)
      if (!id) return;

      try {
        const profile = await artistsService.getArtistById(id);
        if (!cancelled) setArtist(profile);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e : new Error(String(e)));
          setArtist(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [artistId, refreshKey]);

  return { artist, isLoading, error, refetch };
}
