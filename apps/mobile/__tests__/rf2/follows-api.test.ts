/**
 * RF2 — Persistencia de las seguidas (src/features/follows/api/follows.ts) y carga de los
 * perfiles de las artistas seguidas (src/features/follows/api/get-followed-artists.ts).
 */
import { followTarget, getFollowedIds, unfollowTarget, type FollowTarget } from '@/features/follows/api/follows';
import { getFollowedArtists } from '@/features/follows/api/get-followed-artists';
import { supabase } from '@/lib/supabase';

import { resetFaker, uuid } from '../../test-utils/factories';
import { createQueryBuilder, type QueryBuilderMock } from '../../test-utils/supabase-query-mock';

jest.mock('@/lib/supabase', () => ({ supabase: { from: jest.fn() } }));

const from = supabase.from as jest.Mock;

function mockQuery(data: unknown, error: unknown = null): QueryBuilderMock {
  const builder = createQueryBuilder({ data, error });
  from.mockReturnValueOnce(builder);
  return builder;
}

const TABLES: [FollowTarget, string, string][] = [
  ['artist', 'artist_follows', 'artist_profile_id'],
  ['user', 'user_follows', 'followed_id'],
  ['venue', 'venue_follows', 'venue_id'],
];

let userId: string;

beforeEach(() => {
  resetFaker();
  from.mockReset();
  userId = uuid();
});

describe('RF2 · getFollowedIds', () => {
  test.each(TABLES)('RF2-PA1 · %s → tabla %s, columna %s', async (target, table, column) => {
    const ids = [uuid(), uuid()];
    const query = mockQuery(ids.map((id) => ({ [column]: id })));

    await expect(getFollowedIds(userId, target)).resolves.toEqual(ids);
    expect(from).toHaveBeenCalledWith(table);
    expect(query.select).toHaveBeenCalledWith(column);
    expect(query.eq).toHaveBeenCalledWith('follower_id', userId);
  });

  it('RF2-E2 · sin seguidas (data null) devuelve una lista vacía', async () => {
    mockQuery(null);
    await expect(getFollowedIds(userId, 'artist')).resolves.toEqual([]);
  });

  it('RF2-E1 · propaga el error de la base de datos', async () => {
    const error = { message: 'permission denied', code: '42501' };
    mockQuery(null, error);
    await expect(getFollowedIds(userId, 'artist')).rejects.toBe(error);
  });
});

describe('RF2 · followTarget', () => {
  test.each(TABLES)('RF2-PA5 · seguir %s inserta en %s (%s)', async (target, table, column) => {
    const targetId = uuid();
    const query = mockQuery(null);

    await followTarget(userId, target, targetId);

    expect(from).toHaveBeenCalledWith(table);
    expect(query.insert).toHaveBeenCalledWith({ follower_id: userId, [column]: targetId });
  });

  it('RF2-PA5 · si ya la seguía (violación de unicidad 23505) no es un error', async () => {
    mockQuery(null, { code: '23505', message: 'duplicate key value' });
    await expect(followTarget(userId, 'artist', uuid())).resolves.toBeUndefined();
  });

  it('RF2-E1 · cualquier otro error se propaga', async () => {
    const error = { code: '42501', message: 'new row violates row-level security policy' };
    mockQuery(null, error);
    await expect(followTarget(userId, 'artist', uuid())).rejects.toBe(error);
  });
});

describe('RF2 · unfollowTarget', () => {
  test.each(TABLES)('RF2-PA6 · dejar de seguir %s borra la fila de %s', async (target, table, column) => {
    const targetId = uuid();
    const query = mockQuery(null);

    await unfollowTarget(userId, target, targetId);

    expect(from).toHaveBeenCalledWith(table);
    expect(query.delete).toHaveBeenCalled();
    expect(query.eq).toHaveBeenNthCalledWith(1, 'follower_id', userId);
    expect(query.eq).toHaveBeenNthCalledWith(2, column, targetId);
  });

  it('RF2-E1 · propaga el error', async () => {
    const error = { code: '08006', message: 'connection failure' };
    mockQuery(null, error);
    await expect(unfollowTarget(userId, 'artist', uuid())).rejects.toBe(error);
  });
});

describe('RF2 · getFollowedArtists', () => {
  it('RF2-PA7 · pide los perfiles de las seguidas ordenados por nombre', async () => {
    const ids = [uuid(), uuid()];
    const artists = [
      { id: ids[1], name: 'Alba', avatar_url: null },
      { id: ids[0], name: 'Zoe', avatar_url: 'https://x/zoe.png' },
    ];
    const query = mockQuery(artists);

    await expect(getFollowedArtists(ids)).resolves.toBe(artists);
    expect(from).toHaveBeenCalledWith('artist_profiles');
    expect(query.select).toHaveBeenCalledWith('id,name,avatar_url');
    expect(query.in).toHaveBeenCalledWith('id', ids);
    expect(query.order).toHaveBeenCalledWith('name', { ascending: true });
  });

  // Particiones de equivalencia del id: UUID válido (mayúsculas/minúsculas) vs. mal formado
  test.each([
    ['vacío', ''],
    ['texto libre', 'not-a-uuid'],
    ['UUID sin guiones', '0f8fad5bd9cb469fa16570867728950e'],
    ['UUID con un carácter de más', '0f8fad5b-d9cb-469f-a165-70867728950ea'],
    ['carácter no hexadecimal', '0f8fad5b-d9cb-469f-a165-70867728950g'],
  ])('RF2-E3 · descarta ids mal formados (%s) sin hacer la consulta', async (_label, badId) => {
    await expect(getFollowedArtists([badId])).resolves.toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });

  it('RF2-E3 · con ids mezclados solo consulta los válidos (también en mayúsculas)', async () => {
    const valid = ['0F8FAD5B-D9CB-469F-A165-70867728950E', uuid()];
    const query = mockQuery([]);
    await getFollowedArtists([valid[0], 'basura', valid[1]]);
    expect(query.in).toHaveBeenCalledWith('id', valid);
  });

  it('RF2-E4 · una artista eliminada no vuelve en la consulta y desaparece de la lista', async () => {
    const [alive, deleted] = [uuid(), uuid()];
    mockQuery([{ id: alive, name: 'Viva', avatar_url: null }]);
    const result = await getFollowedArtists([alive, deleted]);
    expect(result.map((a) => a.id)).toEqual([alive]);
  });

  it('RF2-E1 · propaga el error', async () => {
    const error = { message: 'timeout' };
    mockQuery(null, error);
    await expect(getFollowedArtists([uuid()])).rejects.toBe(error);
  });
});
