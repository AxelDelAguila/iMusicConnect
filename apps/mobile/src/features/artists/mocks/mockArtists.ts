// Datos de prueba para maquetar el perfil mientras no esté conectado Supabase.
// Basados en el mockup "Usuario visualiza perfil de artista".

export const mockArtists = {
  // Artista con valoraciones
  martaRivas: {
    name: 'Marta Rivas',
    avatarUrl: null,
    genres: ['Jazz', 'Soul'],
    locationLabel: 'Valladolid, zona centro',
    averageRating: 4.8,
    totalReviews: 124,
  },
  // Artista nuevo, sin valoraciones (PA Artista sin valoraciones)
  duoCedro: {
    name: 'Dúo Cedro',
    avatarUrl: null,
    genres: ['Folk'],
    locationLabel: 'Segovia, zona norte',
    averageRating: null,
    totalReviews: 0,
  },
};