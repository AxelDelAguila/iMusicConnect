import { supabase } from '@/lib/supabase';

// Comprueba el código de 6 dígitos que Supabase envía al crear la cuenta
// (plantilla "Confirm signup" con {{ .Token }}). Si es correcto, la cuenta queda
// verificada y la sesión iniciada. Devuelve el nombre de usuario para la bienvenida.
export async function verifyEmail(email: string, code: string): Promise<{ username: string | null }> {
  const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code, type: 'signup' });
  if (error) throw error;

  const username = data.user?.user_metadata?.username;
  return { username: typeof username === 'string' ? username : null };
}
