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
