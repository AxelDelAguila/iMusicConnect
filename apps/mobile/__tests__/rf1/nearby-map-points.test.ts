/**
 * RF1 — Se muestran los artistas o eventos de la zona del usuario, y no los que están
 * fuera de su radio de búsqueda o no coinciden con los géneros elegidos.
 *
 * Capa probada: fetchNearbyMapPoints (src/features/discovery/api.ts), que traduce los
 * filtros de la app a los parámetros de la RPC `nearby_map_points` y convierte sus filas
 * en puntos del mapa. Supabase se sustituye por un mock: el filtrado espacial lo hace la
 * base de datos y se valida aparte.
 */
import { fetchNearbyMapPoints } from '@/features/discovery/api';
import { supabase } from '@/lib/supabase';

import { artistRow, eventRow, resetFaker } from '../../test-utils/factories';

jest.mock('@/lib/supabase', () => ({ supabase: { rpc: jest.fn() } }));

const rpc = supabase.rpc as jest.Mock;
const VALENCIA = { latitude: 39.4699, longitude: -0.3763 };

function rpcReturns(data: unknown, error: unknown = null) {
  rpc.mockResolvedValueOnce({ data, error });
}

beforeEach(() => {
  resetFaker();
  rpc.mockReset();
});

describe('RF1 · Parámetros enviados a nearby_map_points', () => {
  // Valores límite y particiones del radio: el cliente lo envía tal cual y la RPC lo acota a [0, 200] km
  test.each([
    ['radio mínimo', 0],
    ['opción más pequeña', 5],
    ['radio por defecto', 25],
    ['opción más grande', 100],
    ['límite superior de la RPC', 200],
    ['por encima del límite', 250],
  ])('RF1-PA1 · %s (%d km) se envía como p_radius_km', async (_label, radiusKm) => {
    rpcReturns([]);
    await fetchNearbyMapPoints(VALENCIA, radiusKm);
    expect(rpc).toHaveBeenCalledWith(
      'nearby_map_points',
      expect.objectContaining({ p_lat: VALENCIA.latitude, p_lng: VALENCIA.longitude, p_radius_km: radiusKm }),
    );
  });

  test.each([
    ['all', null],
    ['solo', 'solo'],
    ['band', 'band'],
  ] as const)('RF1-PA3 · tipo de artista «%s» → p_artist_type %p', async (artistType, expected) => {
    rpcReturns([]);
    await fetchNearbyMapPoints(VALENCIA, 25, artistType);
    expect(rpc.mock.calls[0][1].p_artist_type).toBe(expected);
  });

  test.each([
    ['vacío', '', null],
    ['solo espacios', '   ', null],
    ['texto normal', 'Rosalía', 'Rosalía'],
    ['con espacios alrededor', '  jazz club  ', 'jazz club'],
    ['con comodines SQL (los escapa la RPC)', '50%_off', '50%_off'],
  ])('RF1-PA5 · búsqueda %s → p_query %p', async (_label, query, expected) => {
    rpcReturns([]);
    await fetchNearbyMapPoints(VALENCIA, 25, 'all', query);
    expect(rpc.mock.calls[0][1].p_query).toBe(expected);
  });

  test.each([
    ['sin géneros (todos)', [], null],
    ['un género', ['rock'], ['rock']],
    ['varios géneros (OR)', ['rock', 'jazz', 'flamenco'], ['rock', 'jazz', 'flamenco']],
  ])('RF1-PA2 · %s → p_genres %p', async (_label, genres, expected) => {
    rpcReturns([]);
    await fetchNearbyMapPoints(VALENCIA, 25, 'all', '', genres);
    expect(rpc.mock.calls[0][1].p_genres).toEqual(expected);
  });

  it('RF1-PA1 · sin filtros usa los valores por defecto', async () => {
    rpcReturns([]);
    await fetchNearbyMapPoints(VALENCIA, 25);
    expect(rpc).toHaveBeenCalledWith('nearby_map_points', {
      p_lat: VALENCIA.latitude,
      p_lng: VALENCIA.longitude,
      p_radius_km: 25,
      p_artist_type: null,
      p_query: null,
      p_genres: null,
    });
  });
});

describe('RF1 · Conversión de filas en puntos del mapa', () => {
  it('RF1-PA1 · devuelve todos los puntos de la RPC conservando el orden por distancia', async () => {
    const rows = [artistRow({ distance_km: 1.2 }), eventRow({ distance_km: 3.4 }), artistRow({ distance_km: 9.9 })];
    rpcReturns(rows);

    const points = await fetchNearbyMapPoints(VALENCIA, 10);

    expect(points.map((p) => p.entityId)).toEqual(rows.map((r) => r.id));
    expect(points.map((p) => p.distanceKm)).toEqual([1.2, 3.4, 9.9]);
  });

  it('RF1-PA1 · el id del punto combina tipo e id real para no repetir claves en el mapa', async () => {
    const sharedId = '00000000-0000-4000-8000-000000000001';
    rpcReturns([artistRow({ id: sharedId }), eventRow({ id: sharedId })]);

    const [artist, event] = await fetchNearbyMapPoints(VALENCIA, 25);

    expect(artist.id).toBe(`artist-${sharedId}`);
    expect(event.id).toBe(`event-${sharedId}`);
    expect(artist.entityId).toBe(event.entityId);
  });

  test.each([
    ['solista con ciudad', { artist_type: 'solo', city: 'Valencia' }, 'Solista · Valencia'],
    ['banda con ciudad', { artist_type: 'band', city: 'Alzira' }, 'Banda · Alzira'],
    ['sin tipo', { artist_type: null, city: 'Gandia' }, 'Gandia'],
    ['sin ciudad', { artist_type: 'band', city: null }, 'Banda'],
    ['sin tipo ni ciudad', { artist_type: null, city: null }, ''],
  ] as const)('subtítulo de artista: %s', async (_label, overrides, subtitle) => {
    rpcReturns([artistRow({ ...overrides })]);
    const [point] = await fetchNearbyMapPoints(VALENCIA, 25);
    expect(point.subtitle).toBe(subtitle);
    expect(point.startsAt).toBeNull();
  });

  it('subtítulo de evento: fecha corta y sala', async () => {
    const startsAt = '2026-12-05T20:30:00.000Z';
    rpcReturns([eventRow({ starts_at: startsAt, venue: 'Sala Moon', city: 'Valencia' })]);

    const [point] = await fetchNearbyMapPoints(VALENCIA, 25);

    const day = new Date(startsAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    expect(point.subtitle).toBe(`${day} · Sala Moon`);
    expect(point.startsAt).toBe(startsAt);
  });

  test.each([
    ['sin sala usa la ciudad', { venue: null, city: 'Sueca', starts_at: null }, 'Sueca'],
    ['sin fecha ni sala ni ciudad', { venue: null, city: null, starts_at: null }, ''],
  ])('subtítulo de evento: %s', async (_label, overrides, subtitle) => {
    rpcReturns([eventRow(overrides)]);
    const [point] = await fetchNearbyMapPoints(VALENCIA, 25);
    expect(point.subtitle).toBe(subtitle);
  });

  it('si la fecha no se puede formatear, muestra la parte de día del ISO', async () => {
    const spy = jest.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(() => {
      throw new RangeError('Invalid time value');
    });
    rpcReturns([eventRow({ starts_at: '2026-12-05T20:30:00.000Z', venue: 'Sala Moon' })]);

    const [point] = await fetchNearbyMapPoints(VALENCIA, 25);

    expect(point.subtitle).toBe('2026-12-05 · Sala Moon');
    spy.mockRestore();
  });

  it('RF1-PA2 · conserva los géneros de cada punto y convierte null en lista vacía', async () => {
    rpcReturns([artistRow({ genres: ['rock', 'indie'] }), eventRow({ genres: null })]);

    const [artist, event] = await fetchNearbyMapPoints(VALENCIA, 25, 'all', '', ['rock']);

    expect(artist.genres).toEqual(['rock', 'indie']);
    expect(event.genres).toEqual([]);
  });
});

describe('RF1 · Casos de error', () => {
  it('RF1-E1 · sin resultados en la zona devuelve una lista vacía', async () => {
    rpcReturns([]);
    await expect(fetchNearbyMapPoints(VALENCIA, 5)).resolves.toEqual([]);
  });

  it('RF1-E1 · data null se trata como lista vacía', async () => {
    rpcReturns(null);
    await expect(fetchNearbyMapPoints(VALENCIA, 5)).resolves.toEqual([]);
  });

  it('RF1-E2 · un error de Supabase se propaga para que la pantalla muestre «reintentar»', async () => {
    const error = { message: 'network down', code: 'PGRST000' };
    rpcReturns(null, error);
    await expect(fetchNearbyMapPoints(VALENCIA, 25)).rejects.toBe(error);
  });
});
