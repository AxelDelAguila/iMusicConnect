import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

// La RPC aplica RLS: solo el organizador (can_manage_event) puede cambiar el estado.
export async function cancelEvent(eventId: string): Promise<void> {
  const { error } = await supabase.rpc('cancel_event', { p_event_id: eventId });
  if (error) throw error;
}

export function useCancelEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelEvent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}
