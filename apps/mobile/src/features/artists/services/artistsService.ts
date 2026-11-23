import { genreLabels } from '@/constants/music-genres';
import { supabase } from '@/lib/supabase';
import { ArtistDetailDTO } from '@imusicconnect/shared';

export const artistsService = {
  /**
   * Consulta los datos del perfil de un artista por su identificador único (UUID).
   */
  async getArtistById(artistId: string): Promise<ArtistDetailDTO> {
    // .maybeSingle(): devuelve data = null si no hay fila, en vez de lanzar PGRST116
    const { data, error } = await supabase
      .from('artist_profiles')
      .select('*')
      .eq('id', artistId)
      .maybeSingle();

    if (error) {
      throw new Error(`Error al obtener el perfil del artista: ${error.message}`);
    }

    if (!data) {
      throw new Error('El perfil de artista especificado no existe.');
    }

    // Mapeo de columnas de Supabase (snake_case) al DTO compartido (camelCase)
    return {
      id: data.id,
      stageName: data.name, // Columna 'name' en la BBDD
      bio: data.bio,
      city: data.city ?? 'Ubicación no especificada',
      genres: genreLabels((data.genres as string[] | null) ?? []),
      avatarUrl: data.avatar_url,
      //coverUrl: null,
      isVerified: data.is_verified,
      socialLinks: {},
      createdAt: data.created_at,
      updatedAt: data.updated_at,
      stats: {
        followersCount: 0,
        averageRating: 0,
        totalReviews: 0,
      },
      mediaSamples: [],
    };
  },
};