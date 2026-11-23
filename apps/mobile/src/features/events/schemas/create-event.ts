import { z } from 'zod';

import { GENRE_VALUES } from '@/features/genres/genres';

export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 2000;
export const MAX_EXTRA_ARTISTS = 20;
export const GENRE_OTHER_MAX = 30;
const PRICE_FORMAT = /^\d{1,6}([.,]\d{1,2})?$/;

export function parsePrice(text: string): number {
  return Number(text.trim().replace(',', '.'));
}

const uuid = z.string().uuid();
const optionalText = (max: number) => z.string().trim().max(max);

export const createEventSchema = z
  .object({
    organizer: z.object({ type: z.enum(['artist', 'venue']), id: uuid }),

    title: z.string().trim().min(1, 'El título es obligatorio').max(TITLE_MAX, `Máximo ${TITLE_MAX} caracteres`),
    description: optionalText(DESCRIPTION_MAX),

    startsAt: z.date({ required_error: 'Indica la fecha de inicio' }),
    endsAt: z.date().nullable(),

    // Lugar: sala registrada (venueId) o dirección manual (venueName + address)
    venueId: uuid.nullable(),
    venueName: optionalText(120),
    address: optionalText(200),

    mainArtistId: uuid.nullable(),
    extraArtistIds: z.array(uuid).max(MAX_EXTRA_ARTISTS, `Máximo ${MAX_EXTRA_ARTISTS} artistas`),

    ticketUrl: z.union([z.literal(''), z.string().trim().url('URL no válida')]),
    price: z
      .string()
      .trim()
      .min(1, 'Tiene que elegir un precio')
      .regex(PRICE_FORMAT, 'Introduce un precio válido (por ejemplo 0, 12 o 12,50)'),

    // UT 976: un género de la lista, obligatorio
    genre: z
      .enum(GENRE_VALUES)
      .nullable()
      .refine((genre) => Boolean(genre), 'Elige un género'),
    // Solo se usa con "Otro"
    genreOther: z.string(),
  })
  .superRefine((d, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });

    // Coherencia con el organizador
    if (d.organizer.type === 'artist' && d.mainArtistId !== d.organizer.id) {
      issue('mainArtistId', 'El artista organizador debe ser el principal');
    }
    if (d.organizer.type === 'venue' && d.venueId !== d.organizer.id) {
      issue('venueId', 'La sala organizadora debe ser el lugar del evento');
    }

    // Lugar obligatorio (espejo de events_has_owner + necesidad de ubicación)
    if (!d.venueId && (!d.venueName || !d.address)) {
      issue('address', 'Elige una sala o escribe nombre y dirección del lugar');
    }

    // Fechas (espejo de events_dates_valid)
    if (d.startsAt.getTime() <= Date.now()) {
      issue('startsAt', 'La fecha de inicio debe ser futura');
    }
    if (d.endsAt && d.endsAt.getTime() <= d.startsAt.getTime()) {
      issue('endsAt', 'El fin debe ser posterior al inicio');
    }

    // Género "Otro": hay que escribirlo
    if (d.genre === 'otro') {
      const text = d.genreOther.trim();
      if (text === '') issue('genreOther', 'Escribe el género');
      else if (text.length > GENRE_OTHER_MAX) issue('genreOther', `Máximo ${GENRE_OTHER_MAX} caracteres`);
    }

    // Artistas adicionales: sin duplicados ni repetir el principal
    if (new Set(d.extraArtistIds).size !== d.extraArtistIds.length) {
      issue('extraArtistIds', 'Hay artistas repetidos');
    }
    if (d.mainArtistId && d.extraArtistIds.includes(d.mainArtistId)) {
      issue('extraArtistIds', 'El artista principal no puede estar también como adicional');
    }
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
