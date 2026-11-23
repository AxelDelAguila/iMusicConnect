import { genreLabels } from '@/constants/music-genres';
import type { ArtistDetail } from '@/features/discovery/artist-api';
import type { ArtistProfileHeaderProps } from '../components/ArtistProfileHeader';
import type { ArtistEvent } from '../types';

// Convierte la ficha de Supabase (fetchArtistDetail) a las props de la cabecera del perfil
export function toHeaderProps(detail: ArtistDetail): ArtistProfileHeaderProps {
  const { profile } = detail;
  return {
    name: profile.name,
    avatarUrl: profile.avatar_url,
    genres: genreLabels(profile.genres ?? []),
    // Solo la ciudad, nunca la dirección exacta (PA Privacidad de la ubicación)
    locationLabel: profile.city ?? 'Ubicación no especificada',
    // null si no hay reseñas: la cabecera muestra "Aún sin valoraciones" (PA Artista sin valoraciones)
    averageRating: detail.ratingAverage,
    totalReviews: detail.ratingCount,
  };
}

// Eventos próximos y pasados del artista, en el formato que usan las pestañas Próximos / Pasados
// (ArtistEventsTabs los separa por fecha)
export function toArtistEvents(detail: ArtistDetail): ArtistEvent[] {
  return [...detail.events, ...detail.pastEvents].map((event) => ({
    id: event.id,
    title: event.title,
    address: event.venue_name ?? 'Lugar por confirmar',
    startsAt: event.starts_at,
  }));
}
