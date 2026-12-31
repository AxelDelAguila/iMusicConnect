/**
 * RF1 — Filtro de fechas de los eventos del mapa (src/features/discovery/date-filter.ts).
 * Casos diseñados con valores límite sobre el rango [00:00 de dateFrom, 24:00 de dateTo).
 * Las fechas se crean en hora local, como hace la app.
 */
import { DEFAULT_FILTERS } from '@/features/discovery/constants';
import {
  activePreset,
  dateFilterLabel,
  formatDay,
  matchesDateFilter,
  presetRange,
  startOfDay,
  startOfToday,
} from '@/features/discovery/date-filter';
import type { MapFilters, MapPoint } from '@/features/discovery/types';

const NOW = new Date(2026, 10, 25, 17, 45); // 25 nov 2026, 17:45 (hora local)

function point(kind: MapPoint['kind'], startsAt: Date | null): MapPoint {
  return {
    id: `${kind}-1`,
    entityId: '1',
    kind,
    name: 'Punto',
    subtitle: '',
    latitude: 39.47,
    longitude: -0.37,
    distanceKm: 1,
    genres: [],
    startsAt: startsAt ? startsAt.toISOString() : null,
  };
}

function filters(dateFrom: Date | null, dateTo: Date | null = null): MapFilters {
  return { ...DEFAULT_FILTERS, dateFrom, dateTo };
}

beforeEach(() => {
  jest.useFakeTimers({ now: NOW });
});

afterEach(() => {
  jest.useRealTimers();
});

describe('RF1-PA4 · matchesDateFilter', () => {
  const from = new Date(2026, 11, 1); // 1 dic
  const to = new Date(2026, 11, 3); // 3 dic

  test.each([
    ['justo a las 00:00 del primer día', new Date(2026, 11, 1, 0, 0, 0, 0), true],
    ['1 ms antes del primer día', new Date(2026, 10, 30, 23, 59, 59, 999), false],
    ['a mitad del rango', new Date(2026, 11, 2, 21, 0), true],
    ['último instante del último día', new Date(2026, 11, 3, 23, 59, 59, 999), true],
    ['00:00 del día siguiente al último', new Date(2026, 11, 4, 0, 0, 0, 0), false],
    ['un mes después', new Date(2027, 0, 3, 21, 0), false],
  ])('evento %s → %p', (_label, startsAt, expected) => {
    expect(matchesDateFilter(point('event', startsAt), filters(from, to))).toBe(expected);
  });

  test.each([
    ['ese mismo día por la noche', new Date(2026, 11, 1, 22, 0), true],
    ['al día siguiente', new Date(2026, 11, 2, 0, 0), false],
    ['el día anterior', new Date(2026, 10, 30, 22, 0), false],
  ])('sin dateTo solo cuenta el día de dateFrom: evento %s → %p', (_label, startsAt, expected) => {
    expect(matchesDateFilter(point('event', startsAt), filters(from))).toBe(expected);
  });

  it('una hora dentro de dateFrom no recorta el inicio del día', () => {
    const fromWithTime = new Date(2026, 11, 1, 18, 0);
    expect(matchesDateFilter(point('event', new Date(2026, 11, 1, 9, 0)), filters(fromWithTime))).toBe(true);
  });

  it('los artistas no tienen fecha y siempre se muestran', () => {
    expect(matchesDateFilter(point('artist', null), filters(from, to))).toBe(true);
  });

  it('sin filtro de fechas se muestran todos los eventos', () => {
    expect(matchesDateFilter(point('event', new Date(2030, 0, 1)), filters(null))).toBe(true);
  });

  it('RF1-E3 · un evento sin fecha se oculta cuando hay filtro de fechas', () => {
    expect(matchesDateFilter(point('event', null), filters(from, to))).toBe(false);
  });
});

describe('RF1-PA4 · Atajos de «Días»', () => {
  it('startOfDay y startOfToday devuelven la medianoche local sin modificar la fecha original', () => {
    const original = new Date(2026, 10, 25, 17, 45);
    const midnight = startOfDay(original);
    expect(midnight).toEqual(new Date(2026, 10, 25));
    expect(original.getHours()).toBe(17);
    expect(startOfToday()).toEqual(new Date(2026, 10, 25));
  });

  test.each([
    [{ label: '1 día', days: 0 } as const, new Date(2026, 10, 25)],
    [{ label: '7 días', days: 7 } as const, new Date(2026, 11, 2)],
    [{ label: '14 días', days: 14 } as const, new Date(2026, 11, 9)],
    [{ label: '1 mes', months: 1 } as const, new Date(2026, 11, 25)],
  ])('presetRange(%o) va de hoy a %p', (preset, expectedTo) => {
    expect(presetRange(preset)).toEqual({ dateFrom: new Date(2026, 10, 25), dateTo: expectedTo });
  });

  it('activePreset reconoce el atajo elegido', () => {
    const range = presetRange({ label: '14 días', days: 14 });
    expect(activePreset(range)?.label).toBe('14 días');
  });

  test.each([
    ['sin fechas', null, null],
    ['solo dateFrom', new Date(2026, 10, 25), null],
    ['rango elegido a mano', new Date(2026, 10, 26), new Date(2026, 10, 28)],
  ])('activePreset devuelve null: %s', (_label, dateFrom, dateTo) => {
    expect(activePreset({ dateFrom, dateTo })).toBeNull();
  });
});

describe('RF1-PA4 · Texto del filtro de fechas en la cabecera', () => {
  it('sin fechas no muestra nada', () => {
    expect(dateFilterLabel({ dateFrom: null, dateTo: null })).toBeNull();
  });

  it('con un atajo muestra su nombre', () => {
    expect(dateFilterLabel(presetRange({ label: '1 mes', months: 1 }))).toBe('1 mes');
  });

  it('con un único día muestra ese día', () => {
    const day = new Date(2026, 11, 4);
    expect(dateFilterLabel({ dateFrom: day, dateTo: null })).toBe(formatDay(day));
    expect(dateFilterLabel({ dateFrom: day, dateTo: new Date(day) })).toBe(formatDay(day));
  });

  it('con un rango muestra «inicio – fin»', () => {
    const from = new Date(2026, 11, 4);
    const to = new Date(2026, 11, 7);
    expect(dateFilterLabel({ dateFrom: from, dateTo: to })).toBe(`${formatDay(from)} – ${formatDay(to)}`);
  });
});
