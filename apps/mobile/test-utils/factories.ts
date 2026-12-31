/**
 * Datos sintéticos reproducibles para los tests (Faker.js con semilla fija).
 * Cada test llama a `resetFaker()` en `beforeEach` para obtener siempre los mismos datos.
 */
import { faker } from '@faker-js/faker';

import type { FeedPost } from '@/features/posts/api/get-feed-posts';

export const FAKER_SEED = 976;

export function resetFaker(seed = FAKER_SEED): void {
  faker.seed(seed);
}

// Géneros válidos según la restricción CHECK de la migración music_genres
export const VALID_GENRES = ['rock', 'pop', 'indie', 'electronica', 'hip-hop', 'reggaeton', 'flamenco', 'jazz'] as const;

/** Fila tal y como la devuelve la RPC nearby_map_points. */
export interface NearbyRowFixture {
  id: string;
  kind: 'artist' | 'event';
  name: string;
  artist_type: 'solo' | 'band' | null;
  city: string | null;
  venue: string | null;
  starts_at: string | null;
  latitude: number;
  longitude: number;
  distance_km: number;
  genres: string[] | null;
}

export function artistRow(overrides: Partial<NearbyRowFixture> = {}): NearbyRowFixture {
  return {
    id: faker.string.uuid(),
    kind: 'artist',
    name: faker.music.artist(),
    artist_type: faker.helpers.arrayElement(['solo', 'band'] as const),
    city: faker.location.city(),
    venue: null,
    starts_at: null,
    latitude: faker.location.latitude({ min: 39.3, max: 39.6 }),
    longitude: faker.location.longitude({ min: -0.5, max: -0.2 }),
    distance_km: faker.number.float({ min: 0, max: 25, fractionDigits: 2 }),
    genres: faker.helpers.arrayElements(VALID_GENRES, { min: 1, max: 3 }),
    ...overrides,
  };
}

export function eventRow(overrides: Partial<NearbyRowFixture> = {}): NearbyRowFixture {
  return {
    id: faker.string.uuid(),
    kind: 'event',
    name: `${faker.music.songName()} en directo`,
    artist_type: faker.helpers.arrayElement(['solo', 'band'] as const),
    city: faker.location.city(),
    venue: `Sala ${faker.company.name()}`,
    starts_at: faker.date.soon({ days: 30, refDate: '2026-11-25T12:00:00Z' }).toISOString(),
    latitude: faker.location.latitude({ min: 39.3, max: 39.6 }),
    longitude: faker.location.longitude({ min: -0.5, max: -0.2 }),
    distance_km: faker.number.float({ min: 0, max: 25, fractionDigits: 2 }),
    genres: faker.helpers.arrayElements(VALID_GENRES, { min: 1, max: 3 }),
    ...overrides,
  };
}

export function feedPost(overrides: Partial<FeedPost> = {}): FeedPost {
  const createdAt = faker.date.recent({ days: 10, refDate: '2026-11-25T12:00:00Z' }).toISOString();
  return {
    id: faker.string.uuid(),
    artist_profile_id: faker.string.uuid(),
    venue_id: null,
    author_user_id: faker.string.uuid(),
    body: faker.lorem.sentence(),
    media_paths: [],
    event_id: null,
    created_at: createdAt,
    updated_at: createdAt,
    artist_profiles: { name: faker.music.artist(), avatar_url: faker.image.avatar() },
    venues: null,
    ...overrides,
  };
}

export function uuid(): string {
  return faker.string.uuid();
}
