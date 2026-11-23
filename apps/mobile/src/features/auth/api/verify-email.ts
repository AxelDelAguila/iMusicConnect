import { supabase } from '@/lib/supabase';

// Confirma el correo con el código que Supabase envía al crear la cuenta.
// Si es correcto, la sesión queda iniciada (use-session lo detecta solo).
export async function verifyEmailCode(email: string, code: string) {
  const { error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'signup' });
  if (error) throw error;
}

// Vuelve a enviar el correo con un código nuevo.
export async function resendConfirmationCode(email: string) {
  const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
  if (error) throw error;
}
