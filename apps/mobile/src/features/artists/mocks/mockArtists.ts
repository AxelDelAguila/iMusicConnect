// Datos de prueba para maquetar el perfil mientras no esté conectado Supabase.
// Basados en el mockup "Usuario visualiza perfil de artista".
import type { ArtistProfileHeaderProps } from '../components/ArtistProfileHeader';
import type { ArtistEvent } from '../types';

export type MockArtist = ArtistProfileHeaderProps & {
  id: string;
  bio: string | null;
  events: ArtistEvent[];
  isAvailable: boolean; // false = perfil eliminado o desactivado
  distanceKm: number;
};
export const mockSearchRadiusKm = 10;

// Fechas relativas a hoy, para que los eventos "próximos" sigan siéndolo con el tiempo
function daysFromNow(days: number, hour: number, minute = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const mockArtists: Record<'martaRivas' | 'duoCedro' | 'luciaVega' | 'trioAlameda',  MockArtist> = {
  // Artista con valoraciones y eventos
  martaRivas: {
    id: 'marta-rivas',
    name: 'Marta Rivas',
    avatarUrl: null,
    genres: ['Jazz', 'Soul'],
    locationLabel: 'Valladolid, zona centro',
    averageRating: 4.8,
    totalReviews: 124,
    followersCount: 311, // Sin contar al usuario actual
    isAvailable: true,
    distanceKm: 3,
    bio:
      'Cantante y pianista de jazz con más de ocho años tocando en salas y eventos privados. ' +
      'Repertorio propio y versiones de soul, bossa nova y standards.',
    events: [
      {
        id: 'e1',
        title: 'Cena con jazz — La Parra',
        address: 'Calle Teresa Gil 8',
        startsAt: daysFromNow(23, 22),
      },
      {
        id: 'e2',
        title: 'Noche de Jazz — Sala Bala',
        address: 'Calle Santiago 12',
        startsAt: daysFromNow(4, 21, 30),
      },
      {
        id: 'e3',
        title: 'Soul en el Patio',
        address: 'Plaza Mayor 3',
        startsAt: daysFromNow(9, 20),
      },
      {
        id: 'e4',
        title: 'Festival Otoño Sonoro',
        address: 'Plaza Mayor',
        startsAt: daysFromNow(-29, 20),
        rating: 5,
        review: 'Una voz preciosa, el público se levantó.',
      },
      {
        id: 'e5',
        title: 'Boda en Finca Los Pinos',
        address: 'Evento privado',
        startsAt: daysFromNow(-47, 19),
        rating: 4,
        review: 'Muy profesional y puntual.',
      },
      {
        id: 'e6',
        title: 'Noche de Jazz — Sala Bala',
        address: 'Calle Santiago 12',
        startsAt: daysFromNow(-95, 21, 30),
        rating: 4.9,
        review: 'Repertorio perfecto para una noche de verano.',
      },
    ],
  },
  // Artista nuevo, sin valoraciones ni eventos (PA Artista sin valoraciones / sin eventos próximos)
  duoCedro: {
    id: 'duo-cedro',
    name: 'Dúo Cedro',
    avatarUrl: null,
    genres: ['Folk'],
    locationLabel: 'Segovia, zona norte',
    averageRating: null,
    totalReviews: 0,
    followersCount: 0,
    isAvailable: true,
    distanceKm: 8,
    bio: null,
    events: [],
  },

    luciaVega: {
    id: 'lucia-vega',
    name: 'Lucía Vega',
    avatarUrl: null,
    genres: ['Flamenco'],
    locationLabel: 'Valladolid, zona sur',
    averageRating: 4.6,
    totalReviews: 38,
    followersCount: 87,
    isAvailable: true,
    distanceKm: 5,
    bio: 'Cantaora con raíces en Jerez. Flamenco tradicional y fusión con guitarra y cajón.',
    events: [
      {
        id: 'e7',
        title: 'Tablao — La Parra',
        address: 'Calle Teresa Gil 8',
        startsAt: daysFromNow(12, 21),
      },
    ],
  },
  // Perfil desactivado (PA Artista seguida que deja de estar disponible)
  trioAlameda: {
    id: 'trio-alameda',
    name: 'Trío Alameda',
    avatarUrl: null,
    genres: ['Blues'],
    locationLabel: 'Valladolid, zona oeste',
    averageRating: null,
    totalReviews: 0,
    followersCount: 12,
    isAvailable: false,
    distanceKm: 6,
    bio: null,
    events: [],
  },

  
};


export const mockArtistList: MockArtist[] = Object.values(mockArtists);

export function findMockArtist(id: string): MockArtist | undefined {
  return mockArtistList.find((artist) => artist.id === id);
}