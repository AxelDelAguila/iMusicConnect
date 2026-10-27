import type { ArtistEvent } from '../types';

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// Próximo evento (el más cercano que aún no ha empezado), o undefined si no hay
export function getNextEvent(events: ArtistEvent[]): ArtistEvent | undefined {
  const now = Date.now();
  return events
    .filter((event) => new Date(event.startsAt).getTime() >= now)
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0];
}

// Fecha corta, p. ej. "02 nov"
export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]}`;
}