import { colors } from '@/theme/colors';

import type { BookingRequestStatus } from './api/received-booking-requests';

// Textos y formatos compartidos por las solicitudes recibidas (artista) y enviadas (quien contrata)

export const STATUS_LABEL: Record<BookingRequestStatus, string> = {
  pending: 'Pendiente',
  accepted: 'Aceptada',
  declined: 'Rechazada',
};

export const STATUS_COLOR: Record<BookingRequestStatus, string> = {
  pending: colors.brand02,
  accepted: colors.success,
  declined: colors.danger,
};

export const eventDateFormat = new Intl.DateTimeFormat('es-ES', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export const budgetFormat = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' });
