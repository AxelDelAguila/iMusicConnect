import { emailHasAccount } from './api/email-has-account';

export interface LoginError {
  message: string;
  showCreateAccount: boolean; // muestra el enlace "Crear cuenta"
}

// Supabase responde igual si la contraseña es incorrecta o si el correo no existe
function isInvalidCredentials(error: unknown): boolean {
  const e = error as { code?: string; message?: string } | null;
  return e?.code === 'invalid_credentials' || e?.message === 'Invalid login credentials';
}
function isEmailNotConfirmed(error: unknown): boolean {
  const e = error as { code?: string; message?: string } | null;
  return e?.code === 'email_not_confirmed' || e?.message === 'Email not confirmed';
}
// Traduce el error de Supabase al iniciar sesión a un mensaje para el usuario
export async function getLoginError(error: unknown, email: string): Promise<LoginError> {
  if (isInvalidCredentials(error)) {
    // Para distinguir los dos casos se pregunta a la base de datos si el correo tiene cuenta
    const hasAccount = await emailHasAccount(email);

    // PA No existe ninguna cuenta
    if (hasAccount === false) {
      return { message: 'No hay ninguna cuenta con este correo', showCreateAccount: true };
    }
    // PA Contraseña incorrecta (también si no se ha podido comprobar el correo)
    return { message: 'La contraseña no es correcta', showCreateAccount: false };
  }

  // Sin conexión o fallo del servidor: no es culpa de la contraseña
  return {
    message: 'No se ha podido iniciar sesión. Revisa tu conexión e inténtalo de nuevo.',
    showCreateAccount: false,
  };
}