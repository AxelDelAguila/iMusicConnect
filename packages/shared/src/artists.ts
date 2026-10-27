

export interface ArtistSocialLinks {
    spotify?: string;
    instagram?: string;
    youtube?: string;
    soundcloud?: string;
    website?: string;
}

export interface ArtistMedia {
    id: string;
    title: string;
    mediaUrl: string;
    type: 'audio' | 'video';
    durationSeconds?: number;
}

export interface ArtistStats {
    followersCount: number;
    monthlyListeners?: number;
    averageRating: number | null; // null = aún sin valoraciones; no debe mostrarse 0 estrellas (PA Artista sin valoraciones)
    totalReviews: number;
}

export interface ArtistProfile {
  id: string;             // UUID del artista / ID de usuario
  stageName: string;      // Nombre artístico
  bio: string | null;     // Biografía detallada tipo blog
  city: string;           // Ciudad de origen/actuación principal (ej. Valencia)
  genres: string[];       // Etiquetas de géneros musicales
  avatarUrl: string | null; // Foto de perfil
  //coverUrl: string | null;  // Foto de portada
  isVerified: boolean;    // Estado de verificación del perfil
  socialLinks: ArtistSocialLinks;
  createdAt: string;
  updatedAt: string;
}

export interface ArtistListItemDTO {
  id: string;
  stageName: string;
  city: string;
  genres: string[];
  avatarUrl: string | null;
  isVerified: boolean;
  averageRating: number;
}

export interface ArtistDetailDTO extends ArtistProfile {
  stats: ArtistStats;
  mediaSamples: ArtistMedia[];
  isFollowing?: boolean; // Indica si el usuario autenticado que observa ya sigue al artista
}