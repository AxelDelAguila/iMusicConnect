/*import { supabase } from '@/supabase';
import { ArtistDetailDTO } from '@imusicconect/shared';

export const artistsService = {
  /**
   * Consulta los datos del perfil de un artista por su identificador único (UUID).
   *//*
  async getArtistById(artistId: string): Promise<ArtistDetailDTO> {
    const { data, error } = await supabase
      .from('artist_profiles')
      .select('*')
      .eq('id', artistId)
      .single();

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
      genres: [], // Se integrará con la tabla/relación de géneros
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
};*/