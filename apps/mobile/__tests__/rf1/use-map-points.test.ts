/**
 * RF1 — Hook useMapPoints (src/features/discovery/hooks/useMapPoints.ts).
 * Comprueba que el mapa muestra los puntos de la ÚLTIMA búsqueda pedida: espera de 300 ms
 * entre cambios rápidos, respuestas obsoletas descartadas y estado de error con reintento.
 */
import { act, renderHook } from '@testing-library/react-native';

import { fetchNearbyMapPoints } from '@/features/discovery/api';
import type { ArtistTypeFilter, Coordinates, MapPoint } from '@/features/discovery/types';
import { useMapPoints } from '@/features/discovery/hooks/useMapPoints';

jest.mock('@/features/discovery/api', () => ({ fetchNearbyMapPoints: jest.fn() }));

const fetchMock = fetchNearbyMapPoints as jest.MockedFunction<typeof fetchNearbyMapPoints>;
const VALENCIA: Coordinates = { latitude: 39.4699, longitude: -0.3763 };
const MADRID: Coordinates = { latitude: 40.4168, longitude: -3.7038 };

interface Props {
  center: Coordinates;
  radiusKm: number;
  artistType?: ArtistTypeFilter;
  query?: string;
  genres?: string[];
}

function mapPoint(name: string): MapPoint {
  return {
    id: `artist-${name}`,
    entityId: name,
    kind: 'artist',
    name,
    subtitle: '',
    latitude: VALENCIA.latitude,
    longitude: VALENCIA.longitude,
    distanceKm: 1,
    genres: [],
    startsAt: null,
  };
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

function renderMapPoints(initial: Props) {
  return renderHook(
    ({ center, radiusKm, artistType, query, genres }: Props) =>
      useMapPoints(center, radiusKm, artistType, query, genres),
    { initialProps: initial },
  );
}

async function flushDebounce() {
  await act(async () => {
    jest.advanceTimersByTime(300);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  fetchMock.mockReset();
});

afterEach(() => {
  jest.useRealTimers();
});

describe('RF1 · useMapPoints', () => {
  it('RF1-PA1 · empieza cargando y, tras 300 ms, muestra los puntos de la zona', async () => {
    fetchMock.mockResolvedValue([mapPoint('a'), mapPoint('b')]);
    const { result } = await renderMapPoints({ center: VALENCIA, radiusKm: 25 });

    expect(result.current.status).toBe('loading');
    expect(fetchMock).not.toHaveBeenCalled();

    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledWith(VALENCIA, 25, 'all', '', []);
    expect(result.current.status).toBe('success');
    expect(result.current.points.map((p) => p.name)).toEqual(['a', 'b']);
  });

  it('RF1-PA1 · cambios rápidos del radio lanzan una sola consulta con el último valor', async () => {
    fetchMock.mockResolvedValue([]);
    const { rerender } = await renderMapPoints({ center: VALENCIA, radiusKm: 5 });

    await rerender({ center: VALENCIA, radiusKm: 10 });
    await act(() => jest.advanceTimersByTime(100));
    await rerender({ center: VALENCIA, radiusKm: 50 });
    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(VALENCIA, 50, 'all', '', []);
  });

  it('RF1-PA2/PA3/PA5 · pasa todos los filtros a la consulta', async () => {
    fetchMock.mockResolvedValue([]);
    await renderMapPoints({ center: VALENCIA, radiusKm: 10, artistType: 'band', query: 'rock', genres: ['rock', 'jazz'] });
    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledWith(VALENCIA, 10, 'band', 'rock', ['rock', 'jazz']);
  });

  it('RF1-PA2 · un array de géneros nuevo con el mismo contenido no repite la consulta', async () => {
    fetchMock.mockResolvedValue([]);
    const { rerender } = await renderMapPoints({ center: VALENCIA, radiusKm: 25, genres: ['rock'] });
    await flushDebounce();

    await rerender({ center: VALENCIA, radiusKm: 25, genres: ['rock'] });
    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('RF1-PA2 · cambiar los géneros sí vuelve a consultar', async () => {
    fetchMock.mockResolvedValue([]);
    const { rerender } = await renderMapPoints({ center: VALENCIA, radiusKm: 25, genres: ['rock'] });
    await flushDebounce();

    await rerender({ center: VALENCIA, radiusKm: 25, genres: ['rock', 'pop'] });
    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenLastCalledWith(VALENCIA, 25, 'all', '', ['rock', 'pop']);
  });

  it('RF1-PA1 · una respuesta lenta de la zona anterior no sobrescribe la de la zona nueva', async () => {
    const slowValencia = deferred<MapPoint[]>();
    fetchMock.mockReturnValueOnce(slowValencia.promise).mockResolvedValueOnce([mapPoint('madrid')]);

    const { result, rerender } = await renderMapPoints({ center: VALENCIA, radiusKm: 25 });
    await flushDebounce(); // primera consulta (Valencia) en curso

    await rerender({ center: MADRID, radiusKm: 25 });
    await flushDebounce(); // segunda consulta (Madrid) resuelta

    await act(async () => slowValencia.resolve([mapPoint('valencia')]));

    expect(result.current.points.map((p) => p.name)).toEqual(['madrid']);
    expect(result.current.status).toBe('success');
  });

  it('RF1-E2 · si la consulta falla, pasa a error y conserva los puntos anteriores', async () => {
    fetchMock.mockResolvedValueOnce([mapPoint('a')]).mockRejectedValueOnce(new Error('offline'));
    const { result, rerender } = await renderMapPoints({ center: VALENCIA, radiusKm: 25 });
    await flushDebounce();

    await rerender({ center: VALENCIA, radiusKm: 50 });
    await flushDebounce();

    expect(result.current.status).toBe('error');
    expect(result.current.points.map((p) => p.name)).toEqual(['a']);
  });

  it('RF1-E2 · un error de una consulta ya obsoleta se ignora', async () => {
    const slowFail = deferred<MapPoint[]>();
    fetchMock.mockReturnValueOnce(slowFail.promise).mockResolvedValueOnce([mapPoint('b')]);
    const { result, rerender } = await renderMapPoints({ center: VALENCIA, radiusKm: 25 });
    await flushDebounce();

    await rerender({ center: VALENCIA, radiusKm: 50 });
    await flushDebounce();
    await act(async () => slowFail.reject(new Error('timeout')));

    expect(result.current.status).toBe('success');
  });

  it('RF1-E2 · refetch reintenta la misma búsqueda', async () => {
    fetchMock.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([mapPoint('a')]);
    const { result } = await renderMapPoints({ center: VALENCIA, radiusKm: 25 });
    await flushDebounce();
    expect(result.current.status).toBe('error');

    await act(() => result.current.refetch());
    expect(result.current.status).toBe('loading');
    await flushDebounce();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe('success');
    expect(result.current.points).toHaveLength(1);
  });

  it('al desmontar la pantalla no se lanza la consulta pendiente', async () => {
    fetchMock.mockResolvedValue([]);
    const { unmount } = await renderMapPoints({ center: VALENCIA, radiusKm: 25 });
    await unmount();
    await flushDebounce();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
