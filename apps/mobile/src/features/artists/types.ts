// Evento de un artista. Pendiente de acordar con Jaime y mover a packages/shared.
export interface ArtistEvent {
  id: string;
  title: string;
  address: string; // Dirección del local (los eventos sí la muestran, PA Privacidad)
  startsAt: string; // Fecha y hora en formato ISO, p. ej. "2026-10-29T20:00:00.000Z"
  rating?: number | null; // Valoración del evento (solo eventos pasados)
  review?: string; // Comentario destacado (solo eventos pasados)
}