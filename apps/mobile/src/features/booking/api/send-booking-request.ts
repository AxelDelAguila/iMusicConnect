import { SERVER_URL } from '@/config/env';
import { supabase } from '@/lib/supabase';

export interface SendBookingRequestPayload {
  artistId: string;
  name: string;
  contactEmail: string;
  /** Fecha ISO del evento */
  eventDate: string;
  budget: number;
  message: string;
}

export type BookingRequestErrorCode =
  | 'UNAUTHORIZED'
  | 'VALIDATION_ERROR'
  | 'ARTIST_NOT_FOUND'
  | 'BOOKING_NOT_AVAILABLE'
  | 'BOOKING_UNAVAILABLE';

export class BookingRequestError extends Error {
  constructor(
    public code: BookingRequestErrorCode,
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'BookingRequestError';
  }
}

/**
 * Envía la solicitud de contratación al servidor Express.
 * El servidor aún no manda correos reales: valida, comprueba la disponibilidad
 * del artista y registra la solicitud en su consola (mock).
 */
export async function sendBookingRequest(payload: SendBookingRequestPayload): Promise<void> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  let response: Response;
  try {
    response = await fetch(`${SERVER_URL}/api/booking-request`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new BookingRequestError(
      'BOOKING_UNAVAILABLE',
      0,
      'No se ha podido enviar la solicitud: el servidor no está disponible. Inténtalo de nuevo más tarde.',
    );
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const error = (body as { error?: { code?: string; message?: string } } | null)?.error;
    throw new BookingRequestError(
      (error?.code as BookingRequestErrorCode) ?? 'BOOKING_UNAVAILABLE',
      response.status,
      error?.message ?? 'No se ha podido enviar la solicitud. Inténtalo de nuevo.',
    );
  }
}
