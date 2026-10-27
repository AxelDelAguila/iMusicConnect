import type { ArtistDetailDTO } from '@imusicconnect/shared';
import type { ArtistProfileHeaderProps } from '../components/ArtistProfileHeader';

// Convierte el DTO compartido a las props exactas que pide la vista,
// para que los componentes no dependan de los nombres del DTO de Supabase.
export function toArtistProfileHeaderProps(
  artist: ArtistDetailDTO,
): ArtistProfileHeaderProps {
  return {
    name: artist.stageName,
    avatarUrl: artist.avatarUrl,
    genres: artist.genres,
    locationLabel: artist.city,
    // Sin reseñas no hay nota que mostrar: la cabecera pinta el chip "Aún sin valoraciones"
    averageRating: artist.stats.totalReviews > 0 ? artist.stats.averageRating : null,
    totalReviews: artist.stats.totalReviews,
  };
}
