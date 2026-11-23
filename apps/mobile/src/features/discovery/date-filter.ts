import { DAY_PRESETS } from './constants';
import type { MapFilters, MapPoint } from './types';

/** Copia de la fecha a las 00:00 (hora local). */
export function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/** Hoy a las 00:00: la fecha mínima que se puede elegir en los filtros. */
export function startOfToday(): Date {
  return startOfDay(new Date());
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function formatDay(date: Date): string {
  return date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
}

/**
 * ¿Se muestra este punto con el filtro de fechas?
 * Los artistas no tienen fecha, así que siempre se muestran; los eventos solo si
 * empiezan entre las 00:00 de `dateFrom` y el final del día de `dateTo` (o de `dateFrom`).
 */
export function matchesDateFilter(point: MapPoint, { dateFrom, dateTo }: MapFilters): boolean {
  if (point.kind !== 'event' || !dateFrom) return true;
  if (!point.startsAt) return false;

  const from = startOfDay(dateFrom).getTime();
  const toExclusive = addDays(startOfDay(dateTo ?? dateFrom), 1).getTime();
  const startsAt = new Date(point.startsAt).getTime();
  return startsAt >= from && startsAt < toExclusive;
}

type DayPreset = (typeof DAY_PRESETS)[number];

/** Rango de un atajo de «Días»: de hoy a hoy + N días (o meses). */
export function presetRange(preset: DayPreset, today: Date = startOfToday()): { dateFrom: Date; dateTo: Date } {
  const dateTo = new Date(today);
  if ('days' in preset) dateTo.setDate(dateTo.getDate() + preset.days);
  else dateTo.setMonth(dateTo.getMonth() + preset.months);
  return { dateFrom: today, dateTo };
}

/** Atajo que coincide con las fechas elegidas (null si son a mano o no hay). */
export function activePreset({ dateFrom, dateTo }: Pick<MapFilters, 'dateFrom' | 'dateTo'>): DayPreset | null {
  if (!dateFrom || !dateTo) return null;
  return (
    DAY_PRESETS.find((preset) => {
      const range = presetRange(preset);
      return range.dateFrom.getTime() === dateFrom.getTime() && range.dateTo.getTime() === dateTo.getTime();
    }) ?? null
  );
}

/** Texto corto de las fechas para la cabecera: «2 meses», «mar, 4 nov – vie, 7 nov» o null. */
export function dateFilterLabel(filters: Pick<MapFilters, 'dateFrom' | 'dateTo'>): string | null {
  const { dateFrom, dateTo } = filters;
  if (!dateFrom) return null;
  const preset = activePreset(filters);
  if (preset) return preset.label;
  if (!dateTo || dateTo.getTime() === dateFrom.getTime()) return formatDay(dateFrom);
  return `${formatDay(dateFrom)} – ${formatDay(dateTo)}`;
}
