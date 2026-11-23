// Traduce el error de Supabase al verificar o reenviar el código a un mensaje para el usuario
export function getVerifyError(error: unknown): string {
  const e = error as { code?: string; message?: string; status?: number } | null;

  // PA Código incorrecto o caducado (Supabase no distingue entre los dos casos)
  if (e?.code === 'otp_expired' || e?.message === 'Token has expired or is invalid') {
    return 'El código no es correcto o ha caducado. Pide uno nuevo.';
  }
  // PA Demasiados intentos o reenvíos seguidos
  if (e?.status === 429 || e?.code === 'over_email_send_rate_limit' || e?.code === 'over_request_rate_limit') {
    return 'Demasiados intentos. Espera un momento y vuelve a probar.';
  }

  return 'No se ha podido verificar la cuenta. Revisa tu conexión e inténtalo de nuevo.';
}
