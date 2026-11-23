import { supabase } from '@/lib/supabase';

// artistId: el artista del cartel que el usuario vio. Sin él, el organizador del evento.
export async function createEventReview(
  eventId: string,
  rating: number,
  comment: string,
  artistId?: string
) {

  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('artist_profile_id')
    .eq('id', eventId)
    .single();

  if (eventError) throw eventError;

  if (!artistId && !event?.artist_profile_id) {
    throw new Error('No se ha encontrado el artista del evento');
  }

  const { data: { user }, error: authError } =
    await supabase.auth.getUser();

  if (authError) throw authError;

  if (!user) {
    throw new Error('Debes iniciar sesión para dejar una reseña');
  }

  // Comprobar si el usuario ya ha reseñado este evento
const { data: existingReview, error: checkError } = await supabase
  .from('reviews')
  .select('id')
  .eq('user_id', user.id)
  .eq('event_id', eventId)
  .maybeSingle();

if (checkError) throw checkError;

if (existingReview) {
  throw new Error('Ya has dejado una reseña para este evento');
}
  // Guardar la reseña
  const { error: reviewError } = await supabase
    .from('reviews')
    .insert({
      user_id: user.id,
      artist_profile_id: artistId ?? event.artist_profile_id,
      event_id: eventId,
      rating,
      comment: comment.trim(),
    });

  if (reviewError) throw reviewError;
}