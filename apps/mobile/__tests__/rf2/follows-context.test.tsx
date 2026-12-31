/**
 * RF2 — Estado compartido de las artistas seguidas (src/features/follows/FollowsContext.tsx)
 * y hook useFollowedArtists. Es lo que decide qué artistas, y por tanto qué publicaciones,
 * aparecen en «Siguiendo»; el estado tiene que ser coherente en todas las pantallas.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { useSession } from '@/features/auth/api/use-session';
import { followTarget, getFollowedIds, unfollowTarget } from '@/features/follows/api/follows';
import { useFollowedArtists } from '@/features/follows/api/get-followed-artists';
import { FollowsProvider, useFollows } from '@/features/follows/FollowsContext';
import { supabase } from '@/lib/supabase';

import { createQueryBuilder } from '../../test-utils/supabase-query-mock';

jest.mock('@/lib/supabase', () => ({ supabase: { from: jest.fn() } }));
jest.mock('@/features/auth/api/use-session', () => ({ useSession: jest.fn() }));
jest.mock('@/features/follows/api/follows', () => ({
  getFollowedIds: jest.fn(),
  followTarget: jest.fn(),
  unfollowTarget: jest.fn(),
}));

const useSessionMock = useSession as jest.Mock;
const getFollowedIdsMock = getFollowedIds as jest.Mock;
const followTargetMock = followTarget as jest.Mock;
const unfollowTargetMock = unfollowTarget as jest.Mock;
const fromMock = supabase.from as jest.Mock;

const USER = 'user-1';
const ARTIST_A = 'artist-a';
const ARTIST_B = 'artist-b';

function loginAs(userId: string | null) {
  useSessionMock.mockReturnValue({ session: userId ? { user: { id: userId } } : null, isLoading: false });
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function renderFollows() {
  const hook = await renderHook(() => useFollows(), {
    wrapper: ({ children }: { children: ReactNode }) => <FollowsProvider>{children}</FollowsProvider>,
  });
  await act(async () => {}); // termina la carga inicial de seguidas
  return hook;
}

beforeEach(() => {
  jest.clearAllMocks();
  getFollowedIdsMock.mockResolvedValue([]);
  followTargetMock.mockResolvedValue(undefined);
  unfollowTargetMock.mockResolvedValue(undefined);
});

describe('RF2 · Carga de las seguidas', () => {
  it('RF2-PA1 · con sesión carga las artistas que sigue el usuario', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockResolvedValue([ARTIST_A, ARTIST_B]);

    const { result } = await renderFollows();

    expect(getFollowedIdsMock).toHaveBeenCalledWith(USER, 'artist');
    expect(result.current.followedIds).toEqual([ARTIST_A, ARTIST_B]);
    expect(result.current.isLoading).toBe(false);
    expect(result.current.isFollowing(ARTIST_A)).toBe(true);
    expect(result.current.isFollowing('otra')).toBe(false);
  });

  it('mientras carga indica isLoading y no permite seguir (evita estados incoherentes)', async () => {
    loginAs(USER);
    const pending = deferred<string[]>();
    getFollowedIdsMock.mockReturnValue(pending.promise);

    const { result } = await renderHook(() => useFollows(), {
      wrapper: ({ children }: { children: ReactNode }) => <FollowsProvider>{children}</FollowsProvider>,
    });

    expect(result.current.isLoading).toBe(true);
    await expect(result.current.follow(ARTIST_A)).resolves.toBe('error');
    await expect(result.current.unfollow(ARTIST_A)).resolves.toBe('error');
    expect(followTargetMock).not.toHaveBeenCalled();

    await act(async () => pending.resolve([]));
    expect(result.current.isLoading).toBe(false);
  });

  it('RF2-E2 · sin sesión no hay seguidas ni carga', async () => {
    loginAs(null);
    const { result } = await renderFollows();
    expect(getFollowedIdsMock).not.toHaveBeenCalled();
    expect(result.current.followedIds).toEqual([]);
    expect(result.current.isLoading).toBe(false);
  });

  it('RF2-E1 · si falla la carga (sin conexión) la lista queda vacía y seguir devuelve error', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockRejectedValue(new Error('offline'));

    const { result } = await renderFollows();

    expect(result.current.followedIds).toEqual([]);
    expect(result.current.isLoading).toBe(true);
    await expect(result.current.follow(ARTIST_A)).resolves.toBe('error');
  });

  it('al cambiar de cuenta se descartan las seguidas de la anterior', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockResolvedValueOnce([ARTIST_A]).mockResolvedValueOnce([ARTIST_B]);
    const { result, rerender } = await renderFollows();
    expect(result.current.followedIds).toEqual([ARTIST_A]);

    loginAs('user-2');
    await rerender({});
    await act(async () => {});

    expect(getFollowedIdsMock).toHaveBeenLastCalledWith('user-2', 'artist');
    expect(result.current.followedIds).toEqual([ARTIST_B]);
  });

  it('una carga que llega después de cerrar sesión se ignora', async () => {
    loginAs(USER);
    const slow = deferred<string[]>();
    getFollowedIdsMock.mockReturnValue(slow.promise);
    const { result, rerender } = await renderHook(() => useFollows(), {
      wrapper: ({ children }: { children: ReactNode }) => <FollowsProvider>{children}</FollowsProvider>,
    });

    loginAs(null);
    await rerender({});
    await act(async () => slow.resolve([ARTIST_A]));

    expect(result.current.followedIds).toEqual([]);
  });
});

describe('RF2 · Seguir y dejar de seguir', () => {
  it('RF2-PA5 · seguir añade la artista al instante y la guarda', async () => {
    loginAs(USER);
    const { result } = await renderFollows();

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.follow(ARTIST_A);
    });

    expect(outcome).toBe('ok');
    expect(followTargetMock).toHaveBeenCalledWith(USER, 'artist', ARTIST_A);
    expect(result.current.followedIds).toEqual([ARTIST_A]);
  });

  it('RF2-PA5 · seguir a una artista ya seguida no repite la escritura', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockResolvedValue([ARTIST_A]);
    const { result } = await renderFollows();

    await expect(result.current.follow(ARTIST_A)).resolves.toBe('ok');
    expect(followTargetMock).not.toHaveBeenCalled();
  });

  it('RF2-E1 · si no se puede guardar el seguimiento, se deshace el cambio', async () => {
    loginAs(USER);
    followTargetMock.mockRejectedValue(new Error('offline'));
    const { result } = await renderFollows();

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.follow(ARTIST_A);
    });

    expect(outcome).toBe('error');
    expect(result.current.followedIds).toEqual([]);
  });

  it('RF2-PA6 · dejar de seguir la quita al instante y borra la fila', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockResolvedValue([ARTIST_A, ARTIST_B]);
    const { result } = await renderFollows();

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.unfollow(ARTIST_A);
    });

    expect(outcome).toBe('ok');
    expect(unfollowTargetMock).toHaveBeenCalledWith(USER, 'artist', ARTIST_A);
    expect(result.current.followedIds).toEqual([ARTIST_B]);
  });

  it('RF2-PA6 · dejar de seguir a quien no se sigue no hace nada', async () => {
    loginAs(USER);
    const { result } = await renderFollows();
    await expect(result.current.unfollow(ARTIST_A)).resolves.toBe('ok');
    expect(unfollowTargetMock).not.toHaveBeenCalled();
  });

  it('RF2-E1 · si falla dejar de seguir, la artista vuelve a la lista', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockResolvedValue([ARTIST_A]);
    unfollowTargetMock.mockRejectedValue(new Error('offline'));
    const { result } = await renderFollows();

    let outcome: string | undefined;
    await act(async () => {
      outcome = await result.current.unfollow(ARTIST_A);
    });

    expect(outcome).toBe('error');
    expect(result.current.followedIds).toEqual([ARTIST_A]);
  });

  it('RF2-E1 · al restaurar tras un fallo no duplica la artista si ya se había vuelto a añadir', async () => {
    loginAs(USER);
    getFollowedIdsMock.mockResolvedValue([ARTIST_A]);
    const pendingDelete = deferred<void>();
    unfollowTargetMock.mockReturnValue(pendingDelete.promise);
    const { result } = await renderFollows();

    let unfollowPromise!: Promise<string>;
    await act(async () => {
      unfollowPromise = result.current.unfollow(ARTIST_A);
    });
    await act(async () => {
      await result.current.follow(ARTIST_A); // se vuelve a seguir antes de que falle el borrado
    });
    await act(async () => {
      pendingDelete.reject(new Error('offline'));
      await unfollowPromise;
    });

    expect(result.current.followedIds).toEqual([ARTIST_A]);
  });

  it('RF2-E5 · sin sesión, dejar de seguir pide iniciar sesión', async () => {
    loginAs(null);
    const { result } = await renderFollows();
    await expect(result.current.unfollow(ARTIST_A)).resolves.toBe('needs-login');
  });

  it('RF2-E5 · seguir sin sesión pide iniciar sesión y se completa al entrar', async () => {
    loginAs(null);
    const { result, rerender } = await renderFollows();

    await expect(result.current.follow(ARTIST_A)).resolves.toBe('needs-login');
    expect(followTargetMock).not.toHaveBeenCalled();

    loginAs(USER);
    await rerender({});
    await act(async () => {});
    await act(async () => {});

    expect(followTargetMock).toHaveBeenCalledWith(USER, 'artist', ARTIST_A);
    expect(result.current.followedIds).toEqual([ARTIST_A]);
  });
});

describe('RF2 · useFollows fuera del proveedor', () => {
  it('lanza un error explicativo', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(renderHook(() => useFollows())).rejects.toThrow(
      'useFollows debe usarse dentro de <FollowsProvider>',
    );
    (console.error as jest.Mock).mockRestore();
  });
});

describe('RF2-PA7 · useFollowedArtists', () => {
  it('carga los perfiles de las seguidas con una clave de caché independiente del orden', async () => {
    const ids = ['0f8fad5b-d9cb-469f-a165-70867728950e', '7c9e6679-7425-40de-944b-e07fc1f90ae7'];
    const artists = [{ id: ids[0], name: 'Alba', avatar_url: null }];
    const query = createQueryBuilder({ data: artists, error: null });
    fromMock.mockReturnValue(query);
    // gcTime infinito: sin temporizadores de limpieza de caché que dejen vivo el proceso de Jest
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });

    const { result } = await renderHook(() => useFollowedArtists([ids[1], ids[0]]), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });

    await waitFor(() => expect(result.current.data).toEqual(artists));
    expect(query.in).toHaveBeenCalledWith('id', [ids[1], ids[0]]);
    expect(client.getQueryCache().find({ queryKey: ['follows', 'artists', [ids[0], ids[1]]] })).toBeDefined();
  });
});
