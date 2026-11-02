import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { useSession } from '@/features/auth/api/use-session';
import { supabase } from '@/lib/supabase';

// Qué artistas sigue el usuario, compartido por todas las pantallas
// (PA: el estado debe ser coherente en todas las pantallas donde aparezca la artista).
// Se guarda en los metadatos de la cuenta de Supabase Auth (user_metadata.followed_artist_ids):
// no necesita ninguna tabla nueva y solo el propio usuario puede leerlo (PA Privacidad de los seguidores).
const METADATA_KEY = 'followed_artist_ids';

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

// Los metadatos los puede escribir cualquiera desde su cuenta: nos quedamos solo con textos válidos
function readFollowedIds(metadata: Record<string, unknown> | undefined): string[] {
  const value = metadata?.[METADATA_KEY];
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
}

async function saveFollowedIds(ids: string[]): Promise<boolean> {
  const { error } = await supabase.auth.updateUser({ data: { [METADATA_KEY]: ids } });
  return !error;
}

export function FollowsProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const userId = session?.user.id ?? null;

  const [followedIds, setFollowedIds] = useState<string[]>([]);
  // Usuario cuyas seguidas ya se han cargado. Hasta entonces no se guarda nada,
  // para no sobrescribir la lista guardada con una incompleta.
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
    // getUser() pide los datos frescos al servidor (p. ej. si siguió a alguien desde otro móvil)
    supabase.auth.getUser().then(({ data, error }) => {
      if (error || !data.user) {
        return; // Sin conexión: la lista queda sin cargar y seguir devolverá 'error'
      }
      setFollowedIds(readFollowedIds(data.user.user_metadata));
      setLoadedUserId(data.user.id);
    });
  }, [userId]);

  async function changeFollowedIds(next: string[]): Promise<FollowResult> {
    const previous = followedIds;
    // El botón cambia al instante; si no se puede guardar, vuelve atrás (PA Error al seguir)
    setFollowedIds(next);
    const saved = await saveFollowedIds(next);
    if (!saved) {
      setFollowedIds(previous);
      return 'error';
    }
    return 'ok';
  }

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
    return changeFollowedIds([...followedIds, artistId]);
  }

  async function unfollow(artistId: string): Promise<FollowResult> {
    if (!userId) {
      return 'needs-login';
    }
    if (!isLoaded) {
      return 'error';
    }
    return changeFollowedIds(followedIds.filter((id) => id !== artistId));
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
