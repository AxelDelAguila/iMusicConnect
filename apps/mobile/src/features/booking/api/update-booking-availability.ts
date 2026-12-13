import { supabase } from '@/lib/supabase';

// UPDATE directo: la RLS de artist_profiles (owner/admin vía band_members) decide quién puede.
// Si RLS no deja, PostgREST no da error sino 0 filas: se convierte en error de permisos
// (mismo patrón que updateProfile).
export async function updateBookingAvailability(
  artistId: string,
  available: boolean,
): Promise<void> {
  const { data, error } = await supabase
    .from('artist_profiles')
    .update({ is_available_for_booking: available })
    .eq('id', artistId)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw { code: '42501', message: 'No tienes permiso para cambiar esta opción.' };
  }
}
