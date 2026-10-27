import { createContext, useContext, useState, type ReactNode } from 'react';

// Qué artistas sigue el usuario, compartido por todas las pantallas
// (PA: el estado debe ser coherente en todas las pantallas donde aparezca la artista).
// De momento se guarda solo en memoria; más adelante se conectará con Supabase.
interface FollowsContextValue {
  followedIds: string[];
  isFollowing: (artistId: string) => boolean;
  follow: (artistId: string) => void;
  unfollow: (artistId: string) => void;
}

const FollowsContext = createContext<FollowsContextValue | null>(null);

interface FollowsProviderProps {
  children: ReactNode;
  initialFollowedIds?: string[];
}

export function FollowsProvider({ children, initialFollowedIds = [] }: FollowsProviderProps) {
  const [followedIds, setFollowedIds] = useState<string[]>(initialFollowedIds);

  const value: FollowsContextValue = {
    followedIds,
    isFollowing: (artistId) => followedIds.includes(artistId),
    follow: (artistId) =>
      setFollowedIds((ids) => (ids.includes(artistId) ? ids : [...ids, artistId])),
    unfollow: (artistId) => setFollowedIds((ids) => ids.filter((id) => id !== artistId)),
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