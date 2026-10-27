// Traduce errores de Supabase/Postgres a mensajes para el usuario.
export function toUserMessage(error: unknown): string {
  const e = error as { code?: string; message?: string } | null;
  // P0001: errores de negocio lanzados por nuestras RPC → mensaje pensado para el usuario
  if (e?.code === 'P0001' && e.message) return e.message;

  switch (e?.code) {
    case '42501': // RLS
      return 'No tienes permiso para realizar esta acción.';
    case '23514': // CHECK
      return 'Los datos no cumplen las reglas de validación.';
    case '23503': // FK
      return 'Algún elemento vinculado ya no existe.';
  }
  if (e?.message?.toLowerCase().includes('row-level security')) {
    return 'No tienes permiso para realizar esta acción.';
  }
  return 'Ha ocurrido un error. Inténtalo de nuevo.';
}
