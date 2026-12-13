import { z } from 'zod';

// Solicitud de contratación que un visitante envía desde la ficha del artista.
// Mismos límites que valida el servidor (apps/server/src/routes/booking.ts).
export const BOOKING_NAME_MAX = 80;
export const BOOKING_MESSAGE_MAX = 1000;

const BUDGET_FORMAT = /^\d{1,9}([.,]\d{1,2})?$/;

export function parseBudget(text: string): number {
  return Number(text.trim().replace(',', '.'));
}

export const bookingRequestSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Introduce tu nombre')
    .max(BOOKING_NAME_MAX, `Máximo ${BOOKING_NAME_MAX} caracteres`),
  contactEmail: z
    .string()
    .trim()
    .min(1, 'Introduce tu correo')
    .email('Introduce un correo válido'),
  eventDate: z
    .date({ required_error: 'Indica la fecha del evento' })
    .nullable()
    .refine((value): value is Date => value !== null, 'Indica la fecha del evento')
    // El guard de arriba deja pasar null en tiempo de ejecución si llega vacío:
    // esta segunda comprobación no debe romper, solo avisar cuando hay fecha pasada
    .refine((value) => !value || value.getTime() > Date.now(), 'La fecha debe ser futura'),
  budget: z
    .string()
    .trim()
    .min(1, 'Introduce un presupuesto estimado')
    .regex(BUDGET_FORMAT, 'Introduce un presupuesto válido (por ejemplo 300 o 450,50)'),
  message: z
    .string()
    .trim()
    .min(1, 'Escribe un mensaje para el artista')
    .max(BOOKING_MESSAGE_MAX, `Máximo ${BOOKING_MESSAGE_MAX} caracteres`),
});

// Entrada del formulario (la fecha aún puede ser null) y salida ya validada.
export type BookingRequestFormInput = z.input<typeof bookingRequestSchema>;
export type BookingRequestInput = z.output<typeof bookingRequestSchema>;
