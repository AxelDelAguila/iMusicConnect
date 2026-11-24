import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import { parsePrice, type CreateEventInput } from '../schemas/create-event';

// Una sola llamada a la RPC create_event: evento + artistas extra en una transacción.
// Permisos: RLS (security invoker) → can_manage_event().
export async function createEvent(input: CreateEventInput): Promise<string> {
  const { data, error } = await supabase.rpc('create_event', {
    p_title: input.title,
    p_starts_at: input.startsAt.toISOString(),
    p_ends_at: input.endsAt?.toISOString() ?? null,
    p_artist_id: input.mainArtistId,
    p_venue_id: input.venueId,
    p_description: input.description || null,
    // Con sala registrada, la DB copia nombre/dirección/ubicación de venues
    p_venue_name: input.venueId ? null : input.venueName,
    p_address: input.venueId ? null : input.address,
    p_ticket_url: input.ticketUrl || null,
    p_extra_artist_ids: input.extraArtistIds,
    p_price: parsePrice(input.price),
    // UT 976: un solo género, como lista de un elemento (columna genres de events).
    // Se guarda el valor ('rock', 'hip-hop'…), que es lo que acepta events_genres_valid.
    p_genres: input.genre ? [input.genre] : [],
  });

  if (error) throw error;
  return data as string;
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}
