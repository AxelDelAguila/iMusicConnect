type DbError = { code?: string; message?: string; details?: string | null; hint?: string | null };

function asDbError(error: unknown): DbError | null {
  if (error && typeof error === 'object') return error as DbError;
  return null;
}

// CHECK conocidos de la tabla events → qué revisar en el formulario
const CHECK_MESSAGES: Record<string, string> = {
  events_genres_valid: 'El género elegido no está permitido.',
  events_price_not_negative: 'El precio no puede ser negativo.',
  events_dates_valid: 'Revisa las fechas: el fin debe ser posterior al inicio.',
  events_has_owner: 'El evento necesita un artista o una sala organizadora.',
};

// Traduce errores de Supabase/Postgres a mensajes para el usuario.
export function toUserMessage(error: unknown): string {
  const e = asDbError(error);
  const message = e?.message ?? '';
  // P0001: errores de negocio lanzados por nuestras RPC → mensaje pensado para el usuario
  if (e?.code === 'P0001' && message) return message;

  if (e?.code === '23514') {
    const check = Object.keys(CHECK_MESSAGES).find((name) => message.includes(name));
    return check ? CHECK_MESSAGES[check] : 'Los datos no cumplen las reglas de validación.';
  }

  switch (e?.code) {
    case '42501': // RLS / permisos
      return 'No tienes permiso para realizar esta acción.';
    case '23503': // FK
      return 'Algún elemento vinculado ya no existe.';
    case '23505': // UNIQUE
      return 'Ya existe un elemento con esos datos.';
    case '55000': // p. ej. 'record "v_venue" is not assigned yet' (create_event sin migrar)
      return 'Error interno al guardar (función de la base de datos sin actualizar).';
    case 'PGRST202': // la RPC no existe con esos parámetros
      return 'La base de datos no tiene la versión esperada de la función.';
  }
  if (message.toLowerCase().includes('row-level security')) {
    return 'No tienes permiso para realizar esta acción.';
  }
  if (message.toLowerCase().includes('network') || message.toLowerCase().includes('failed to fetch')) {
    return 'No hay conexión con el servidor. Comprueba tu conexión.';
  }
  return 'Ha ocurrido un error. Inténtalo de nuevo.';
}

// Detalle técnico para identificar el error: código, mensaje original y pista de Postgres.
export function errorDetail(error: unknown): string | null {
  const e = asDbError(error);
  if (!e) return error ? String(error) : null;
  const parts = [
    e.code ? `Código ${e.code}` : null,
    e.message || null,
    e.details ? `Detalle: ${e.details}` : null,
    e.hint ? `Pista: ${e.hint}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}
