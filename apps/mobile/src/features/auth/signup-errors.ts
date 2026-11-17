export interface SignUpError {
  message: string;
  showLogin: boolean; // muestra el enlace "Iniciar sesión"
}

// Traduce el error de Supabase al crear la cuenta a un mensaje para el usuario
export function getSignUpError(error: unknown): SignUpError {
  const e = error as { code?: string; message?: string } | null;

  // PA Correo ya registrado (el código depende de la versión de Supabase)
  if (e?.code === 'user_already_exists' || e?.code === 'email_exists' || e?.message === 'User already registered') {
    return { message: 'Este correo ya está registrado', showLogin: true };
  }

  return { message: 'No se ha podido crear la cuenta. Inténtalo de nuevo.', showLogin: false };
}