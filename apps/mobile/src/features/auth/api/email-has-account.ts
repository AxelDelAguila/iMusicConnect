import { supabase } from '@/lib/supabase';

// ¿Hay una cuenta con este correo? Usa la función email_has_account de la base de datos
// (supabase/migrations/20261111120000_email_has_account.sql).
// Devuelve null si no se puede comprobar (sin conexión, o la función aún no existe).
export async function emailHasAccount(email: string): Promise<boolean | null> {
  const { data, error } = await supabase.rpc('email_has_account', { p_email: email.trim() });
  if (error || typeof data !== 'boolean') {
    return null;
  }
  return data;
}