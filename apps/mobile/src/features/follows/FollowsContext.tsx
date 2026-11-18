import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useSession } from '@/features/auth/api/use-session';

import { followTarget, getFollowedIds, unfollowTarget } from './api/follows';

// Qué artistas sigue el usuario, compartido por todas las pantallas
// (PA: el estado debe ser coherente en todas las pantallas donde aparezca la artista).
// Se guarda en la tabla artist_follows; los contadores los mantiene la base de datos.

// Resultado de seguir / dejar de seguir, para que cada pantalla reaccione
export type FollowResult = 'ok' | 'needs-login' | 'error';

interface FollowsContextValue {
  followedIds: string[];
  isLoading: boolean;
  isFollowing: (artistId: string) => boolean;
  follow: (artistId: string) => Promise<FollowResult>;
  unfollow: (artistId: string) => Promise<FollowResult>;
}

const FollowsContext = createContext<FollowsContextValue | null>(null);

export function FollowsProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id ?? null;

  const [followedIds, setFollowedIds] = useState<string[]>([]);
  // Usuario cuyas seguidas ya se han cargado. Hasta entonces no se permite seguir,
  // para no mostrar un estado incoherente.
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  // Artista que el usuario intentó seguir sin sesión: se sigue al iniciar sesión (PA Seguir sin haber iniciado sesión)
  const [pendingArtistId, setPendingArtistId] = useState<string | null>(null);

  const isLoaded = userId !== null && loadedUserId === userId;

  // Al iniciar o cerrar sesión, cargar las artistas seguidas de esa cuenta
  useEffect(() => {
    setFollowedIds([]);
    setLoadedUserId(null);
    if (!userId) {
      return;
    }

    let cancelled = false;
    getFollowedIds(userId, 'artist')
      .then((ids) => {
        if (cancelled) return;
        setFollowedIds(ids);
        setLoadedUserId(userId);
      })
      .catch(() => {
        // Sin conexión: la lista queda sin cargar y seguir devolverá 'error'
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  async function follow(artistId: string): Promise<FollowResult> {
    if (!userId) {
      setPendingArtistId(artistId);
      return 'needs-login';
    }
    if (!isLoaded) {
      return 'error';
    }
    if (followedIds.includes(artistId)) {
      return 'ok';
    }

    // El botón cambia al instante; si no se puede guardar, vuelve atrás (PA Error al seguir)
    setFollowedIds((prev) => [...prev, artistId]);
    try {
      await followTarget(userId, 'artist', artistId);
      return 'ok';
    } catch {
      setFollowedIds((prev) => prev.filter((id) => id !== artistId));
      return 'error';
    }
  }

  async function unfollow(artistId: string): Promise<FollowResult> {
    if (!userId) {
      return 'needs-login';
    }
    if (!isLoaded) {
      return 'error';
    }
    if (!followedIds.includes(artistId)) {
      return 'ok';
    }

    setFollowedIds((prev) => prev.filter((id) => id !== artistId));
    try {
      await unfollowTarget(userId, 'artist', artistId);
      return 'ok';
    } catch {
      setFollowedIds((prev) => (prev.includes(artistId) ? prev : [...prev, artistId]));
      return 'error';
    }
  }

  // Después de iniciar sesión y cargar sus seguidas, seguir a la artista que estaba pendiente
  useEffect(() => {
    if (isLoaded && pendingArtistId) {
      setPendingArtistId(null);
      follow(pendingArtistId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, pendingArtistId]);

  const value: FollowsContextValue = {
    followedIds,
    isLoading: userId !== null && !isLoaded,
    isFollowing: (artistId) => followedIds.includes(artistId),
    follow,
    unfollow,
  };

  return <FollowsContext.Provider value={value}>{children}</FollowsContext.Provider>;
}

export function useFollows(): FollowsContextValue {
  const context = useContext(FollowsContext);
  if (!context) {
    throw new Error('useFollows debe usarse dentro de <FollowsProvider>');
  }
  return context;
}