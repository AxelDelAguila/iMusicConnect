// Formato de los datos de un evento, compartido por la ficha del mapa y la página del evento.

// Imagen genérica (nota musical) para los eventos que no tienen foto
export const EVENT_PLACEHOLDER = require('../../../assets/images/event-placeholder.png');

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// p. ej. "Sábado, 22 de noviembre · 21:00 - 23:30"
export function formatWhen(startsAt: string, endsAt: string | null): string {
  const start = new Date(startsAt);
  const date = capitalize(
    start.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }),
  );
  const time = (d: Date) => d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  return endsAt ? `${date} · ${time(start)} - ${time(new Date(endsAt))}` : `${date} · ${time(start)}`;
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
