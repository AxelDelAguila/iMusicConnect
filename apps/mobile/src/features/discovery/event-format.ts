// Formato de los datos de un evento, compartido por la ficha del mapa y la página del evento.

// Imagen genérica (nota musical) para los eventos que no tienen foto
export const EVENT_PLACEHOLDER = require('../../../assets/images/event-placeholder.png');

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// p. ej. "Lun, 1 noviembre" (nueva reseña)
export function formatEventDay(startsAt: string): string {
  const date = new Date(startsAt);
  const weekday = capitalize(date.toLocaleDateString('es-ES', { weekday: 'short' }));
  const month = date.toLocaleDateString('es-ES', { month: 'long' });
  return `${weekday}, ${date.getDate()} ${month}`;
}

// p. ej. "Lun, 1 noviembre - 21:00" (página del evento)
export function formatEventWhen(startsAt: string): string {
  return `${formatEventDay(startsAt)} - ${formatTime(startsAt)}`;
}

// p. ej. "lun, 1 nov - 21:00" (ficha de concierto del mapa)
export function formatShortWhen(startsAt: string): string {
  const date = new Date(startsAt);
  const day = date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  return `${day} - ${formatTime(startsAt)}`;
}

// p. ej. "1 Noviembre" (tarjetas de concierto)
export function formatDayMonth(startsAt: string): string {
  const date = new Date(startsAt);
  return `${date.getDate()} ${capitalize(date.toLocaleDateString('es-ES', { month: 'long' }))}`;
}

// p. ej. "21:30"
export function formatTime(startsAt: string): string {
  return new Date(startsAt).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

// "Gratis", "12 €" o "12,50 €". null si el evento no tiene precio (eventos antiguos).
export function formatPrice(price: number | string | null): string | null {
  if (price === null) return null;
  const value = Number(price);
  if (!Number.isFinite(value)) return null;
  if (value === 0) return 'Gratis';
  const decimals = Number.isInteger(value) ? 0 : 2;
  return `${value.toFixed(decimals).replace('.', ',')} €`;
}

// Solo se abren enlaces web: la URL viene de la base de datos.
export function isWebUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

// p. ej. "Miércoles, 17 de diciembre" (tarjeta «cuándo» de la página del evento)
export function formatEventLongDay(startsAt: string): string {
  const date = new Date(startsAt);
  const weekday = capitalize(date.toLocaleDateString('es-ES', { weekday: 'long' }));
  const month = date.toLocaleDateString('es-ES', { month: 'long' });
  return `${weekday}, ${date.getDate()} de ${month}`;
}

// "19:00 – 21:00", o solo "19:00" si el evento no tiene hora de fin
export function formatTimeRange(startsAt: string, endsAt: string | null): string {
  return endsAt ? `${formatTime(startsAt)} – ${formatTime(endsAt)}` : formatTime(startsAt);
}

/**
 * Lugar en dos líneas: nombre del sitio y, debajo, la dirección sin repetir el nombre ni la ciudad.
 * p. ej. ("Plaza de la Virgen", "Plaza de la Virgen, 46001 Valencia", null) -> "46001 Valencia"
 */
export function formatPlaceLines(
  venueName: string | null,
  address: string | null,
  city: string | null,
): { title: string; subtitle: string | null } {
  const title = venueName ?? address ?? 'Sala por confirmar';
  let rest = address && address !== title ? address : null;
  if (rest && venueName && rest.toLowerCase().startsWith(venueName.toLowerCase())) {
    rest = rest.slice(venueName.length).replace(/^[\s,·-]+/, '') || null;
  }
  const parts = [rest];
  if (city && !(rest ?? '').toLowerCase().includes(city.toLowerCase()) && city !== title) parts.push(city);
  const subtitle = parts.filter(Boolean).join(', ');
  return { title, subtitle: subtitle || null };
}
