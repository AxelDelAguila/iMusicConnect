/**
 * RF2 — Se guardan y se muestran adecuadamente las publicaciones de las artistas que
 * sigue el usuario (pestaña «Siguiendo» de la pantalla Conocer).
 *
 * Capa probada: getFeedPosts / useFeedPosts (src/features/posts/api/get-feed-posts.ts).
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { getFeedPosts, useFeedPosts } from '@/features/posts/api/get-feed-posts';
import { supabase } from '@/lib/supabase';

import { feedPost, resetFaker, uuid } from '../../test-utils/factories';
import { createQueryBuilder, type QueryBuilderMock } from '../../test-utils/supabase-query-mock';

jest.mock('@/lib/supabase', () => ({ supabase: { from: jest.fn() } }));

const from = supabase.from as jest.Mock;

function mockQuery(data: unknown, error: unknown = null): QueryBuilderMock {
  const builder = createQueryBuilder({ data, error });
  from.mockReturnValueOnce(builder);
  return builder;
}

beforeEach(() => {
  resetFaker();
  from.mockReset();
});

describe('RF2 · getFeedPosts', () => {
  it('RF2-PA1 · «Siguiendo» pide solo las publicaciones de las artistas seguidas', async () => {
    const followed = [uuid(), uuid()];
    const posts = followed.map((id) => feedPost({ artist_profile_id: id }));
    const query = mockQuery(posts);

    const result = await getFeedPosts(followed);

    expect(from).toHaveBeenCalledWith('posts');
    expect(query.select).toHaveBeenCalledWith('*, artist_profiles(name, avatar_url), venues(name, avatar_url, city)');
    expect(query.in).toHaveBeenCalledWith('artist_profile_id', followed);
    expect(result).toBe(posts);
  });

  it('RF2-PA2 · las publicaciones salen de la más reciente a la más antigua, como máximo 30', async () => {
    const query = mockQuery([]);
    await getFeedPosts([uuid()]);
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: false });
    expect(query.limit).toHaveBeenCalledWith(30);
  });

  it('RF2-PA3 · «Para ti» (null) no filtra por artista', async () => {
    const query = mockQuery([feedPost(), feedPost()]);
    const result = await getFeedPosts(null);
    expect(query.in).not.toHaveBeenCalled();
    expect(result).toHaveLength(2);
  });

  it('no modifica la lista de ids que recibe (se envía una copia)', async () => {
    const followed = Object.freeze([uuid(), uuid()]);
    const query = mockQuery([]);
    await getFeedPosts(followed);
    const sentIds = query.in.mock.calls[0][1];
    expect(sentIds).toEqual(followed);
    expect(sentIds).not.toBe(followed);
  });

  it('RF2-PA1 · cada publicación conserva los datos de su artista para mostrarla', async () => {
    const artistId = uuid();
    const post = feedPost({ artist_profile_id: artistId, artist_profiles: { name: 'Las Ninfas', avatar_url: null } });
    mockQuery([post]);
    const [result] = await getFeedPosts([artistId]);
    expect(result.artist_profiles).toEqual({ name: 'Las Ninfas', avatar_url: null });
  });

  it('RF2-E1 · un error de Supabase se propaga para mostrar «Toca para reintentar»', async () => {
    const error = { message: 'JWT expired', code: 'PGRST301' };
    mockQuery(null, error);
    await expect(getFeedPosts([uuid()])).rejects.toBe(error);
  });
});

describe('RF2 · useFeedPosts', () => {
  function wrapper() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const Wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    return { client, Wrapper };
  }

  it('RF2-E2 · si no sigue a nadie no consulta la base de datos', async () => {
    const { Wrapper } = wrapper();
    const { result } = await renderHook(() => useFeedPosts([]), { wrapper: Wrapper });

    expect(from).not.toHaveBeenCalled();
    expect(result.current.fetchStatus).toBe('idle');
    expect(result.current.data).toBeUndefined();
  });

  it('RF2-PA1 · con artistas seguidas carga sus publicaciones', async () => {
    const followed = [uuid()];
    const posts = [feedPost({ artist_profile_id: followed[0] })];
    mockQuery(posts);
    const { Wrapper } = wrapper();

    const { result } = await renderHook(() => useFeedPosts(followed), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(posts);
  });

  it('RF2-PA3 · «Para ti» se cachea con la clave «all»', async () => {
    mockQuery([]);
    const { client, Wrapper } = wrapper();
    await renderHook(() => useFeedPosts(null), { wrapper: Wrapper });
    await act(async () => {});
    expect(client.getQueryCache().find({ queryKey: ['posts', 'feed', 'all'] })).toBeDefined();
  });

  it('RF2-PA4 · el mismo conjunto de seguidas en otro orden reutiliza la caché', async () => {
    const [a, b] = ['aaaaaaaa-0000-4000-8000-000000000000', 'bbbbbbbb-0000-4000-8000-000000000000'];
    mockQuery([]);
    const { client, Wrapper } = wrapper();

    const { rerender } = await renderHook(({ ids }: { ids: string[] }) => useFeedPosts(ids), {
      wrapper: Wrapper,
      initialProps: { ids: [b, a] },
    });
    await act(async () => {});
    await rerender({ ids: [a, b] });
    await act(async () => {});

    expect(from).toHaveBeenCalledTimes(1);
    expect(client.getQueryCache().find({ queryKey: ['posts', 'feed', [a, b]] })).toBeDefined();
  });

  it('RF2-PA4 · seguir a una artista nueva vuelve a pedir el feed', async () => {
    const [a, b] = [uuid(), uuid()];
    mockQuery([]);
    mockQuery([feedPost({ artist_profile_id: b })]);
    const { Wrapper } = wrapper();

    const { result, rerender } = await renderHook(({ ids }: { ids: string[] }) => useFeedPosts(ids), {
      wrapper: Wrapper,
      initialProps: { ids: [a] },
    });
    await act(async () => {});
    await rerender({ ids: [a, b] });
    await waitFor(() => expect(result.current.data?.[0].artist_profile_id).toBe(b));
    expect(from).toHaveBeenCalledTimes(2);
  });

  it('RF2-E1 · el error de la consulta deja el hook en estado de error', async () => {
    mockQuery(null, { message: 'offline' });
    const { Wrapper } = wrapper();
    const followed = [uuid()]; // fuera del render: la lista debe ser estable, como en la app
    const { result } = await renderHook(() => useFeedPosts(followed), { wrapper: Wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toEqual({ message: 'offline' });
  });
});
