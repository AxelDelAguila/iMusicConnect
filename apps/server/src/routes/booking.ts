/**
 * Solicitudes de contratación de artistas:
 *   POST /api/booking-request
 * Valida la sesión y los datos, comprueba que el artista existe y acepta
 * contrataciones y guarda la solicitud en public.booking_requests, donde la
 * ven los gestores del artista desde la app. El correo al artista sigue
 * siendo un mock: solo se registra en la consola del servidor.
 */
import { Router, type Request, type Response } from 'express';
import { getAuthUser } from '../lib/auth.js';
import { sbGet, sbInsert } from '../lib/supabase.js';

export const bookingRouter = Router();

type BookingErrorCode =
  | 'UNAUTHORIZED'
  | 'VALIDATION_ERROR'
  | 'ARTIST_NOT_FOUND'
  | 'BOOKING_NOT_AVAILABLE'
  | 'BOOKING_UNAVAILABLE';

class BookingError extends Error {
  constructor(
    public code: BookingErrorCode,
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'BookingError';
  }
}

export interface BookingRequestPayload {
  artistId: string;
  name: string;
  contactEmail: string;
  /** Fecha ISO del evento */
  eventDate: string;
  budget: number;
  message: string;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const NAME_MAX = 80;
const MESSAGE_MAX = 1000;
const BUDGET_MAX = 999_999_999;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function trimmedString(value: unknown, field: string, max: number): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new BookingError('VALIDATION_ERROR', 400, `Falta ${field}`);
  }
  const text = value.trim();
  if (text.length > max) {
    throw new BookingError('VALIDATION_ERROR', 400, `${field} es demasiado largo`);
  }
  return text;
}

/** Valida el cuerpo de la petición y devuelve los datos ya saneados. */
export function validateBookingRequest(body: unknown): BookingRequestPayload {
  if (!isPlainObject(body)) {
    throw new BookingError('VALIDATION_ERROR', 400, 'Datos de la solicitud no válidos');
  }

  const artistId = trimmedString(body.artistId, 'el artista', 36);
  if (!UUID_RE.test(artistId)) {
    throw new BookingError('VALIDATION_ERROR', 400, 'Artista no válido');
  }

  const name = trimmedString(body.name, 'tu nombre', NAME_MAX);

  const contactEmail = trimmedString(body.contactEmail, 'tu correo', 120);
  if (!EMAIL_RE.test(contactEmail)) {
    throw new BookingError('VALIDATION_ERROR', 400, 'Introduce un correo válido');
  }

  const eventDate = trimmedString(body.eventDate, 'la fecha del evento', 40);
  const eventTime = Date.parse(eventDate);
  if (Number.isNaN(eventTime) || eventTime <= Date.now()) {
    throw new BookingError('VALIDATION_ERROR', 400, 'La fecha del evento debe ser futura');
  }

  const budget = body.budget;
  if (
    typeof budget !== 'number' ||
    !Number.isFinite(budget) ||
    budget < 0 ||
    budget > BUDGET_MAX
  ) {
    throw new BookingError('VALIDATION_ERROR', 400, 'Introduce un presupuesto válido');
  }

  const message = trimmedString(body.message, 'el mensaje', MESSAGE_MAX);

  return { artistId, name, contactEmail, eventDate, budget, message };
}

interface ArtistRow {
  id: string;
  name: string;
  is_available_for_booking: boolean;
}

async function getArtist(artistId: string): Promise<ArtistRow> {
  let rows: ArtistRow[];
  try {
    rows = await sbGet<ArtistRow>('artist_profiles', {
      id: `eq.${artistId}`,
      select: 'id,name,is_available_for_booking',
      limit: '1',
    });
  } catch (error) {
    console.error('[booking-request] no se ha podido consultar la disponibilidad', error);
    throw new BookingError(
      'BOOKING_UNAVAILABLE',
      502,
      'No se ha podido comprobar la disponibilidad del artista',
    );
  }

  const artist = rows[0];
  if (!artist) {
    throw new BookingError('ARTIST_NOT_FOUND', 404, 'No se ha encontrado el artista');
  }
  if (!artist.is_available_for_booking) {
    throw new BookingError(
      'BOOKING_NOT_AVAILABLE',
      409,
      'Este artista no acepta solicitudes de contratación',
    );
  }
  return artist;
}

async function saveRequest(userId: string, payload: BookingRequestPayload): Promise<string> {
  try {
    const [row] = await sbInsert<{ id: string }>('booking_requests', [
      {
        artist_profile_id: payload.artistId,
        requester_user_id: userId,
        requester_name: payload.name,
        contact_email: payload.contactEmail,
        event_date: payload.eventDate,
        budget: Math.round(payload.budget * 100) / 100,
        message: payload.message,
      },
    ]);
    if (!row) throw new Error('INSERT sin filas');
    return row.id;
  } catch (error) {
    console.error('[booking-request] no se ha podido guardar la solicitud', error);
    throw new BookingError(
      'BOOKING_UNAVAILABLE',
      502,
      'No se ha podido guardar la solicitud. Inténtalo de nuevo.',
    );
  }
}

function handleErrors(error: unknown, res: Response): void {
  if (error instanceof BookingError) {
    res.status(error.status).json({
      error: { code: error.code, message: error.message },
    });
    return;
  }
  console.error('[booking-request] error inesperado', error);
  res.status(500).json({
    error: { code: 'BOOKING_UNAVAILABLE', message: 'Error interno del servidor' },
  });
}

bookingRouter.post('/booking-request', async (req: Request, res: Response) => {
  try {
    const user = await getAuthUser(req);
    if (!user) {
      throw new BookingError('UNAUTHORIZED', 401, 'Sesión no válida');
    }

    const payload = validateBookingRequest(req.body);
    const artist = await getArtist(payload.artistId);
    const requestId = await saveRequest(user.id, payload);

    // Mock del correo al artista: por ahora solo queda registrado en consola.
    console.log(
      [
        '[booking-request] Correo (mock) de solicitud de contratación',
        `  Solicitud: ${requestId}`,
        `  Artista: ${artist.name} (${artist.id})`,
        `  De: ${payload.name} <${payload.contactEmail}>`,
        `  Fecha del evento: ${payload.eventDate}`,
        `  Presupuesto estimado: ${payload.budget} €`,
        `  Mensaje: ${payload.message}`,
      ].join('\n'),
    );

    res.status(201).json({ ok: true, id: requestId });
  } catch (error) {
    handleErrors(error, res);
  }
});
