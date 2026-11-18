import { supabase } from '@/lib/supabase';

// Supabase solo permite pedir un código nuevo cada 60 s (ajustable en el dashboard)
export const RESEND_COOLDOWN_SECONDS = 60;

// Envía un código nuevo para verificar la cuenta. El anterior deja de valer.
export async function resendConfirmation(email: string): Promise<void> {
  const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
  if (error) throw error;
}
