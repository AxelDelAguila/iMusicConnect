import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type BookingRequestStatus = 'pending' | 'accepted' | 'declined';

export type ReceivedBookingRequest = {
  id: string;
  requester_name: string;
  contact_email: string;
  event_date: string;
  budget: number;
  message: string;
  status: BookingRequestStatus;
  created_at: string;
};

// Solicitudes recibidas por un artista, de la más reciente a la más antigua.
// La RLS solo devuelve filas a sus gestores (owner/admin).
export async function getReceivedBookingRequests(artistId: string): Promise<ReceivedBookingRequest[]> {
  const { data, error } = await supabase
    .from('booking_requests')
    .select('id, requester_name, contact_email, event_date, budget, message, status, created_at')
    .eq('artist_profile_id', artistId)
    .order('created_at', { ascending: false })
    .returns<ReceivedBookingRequest[]>();
  if (error) throw error;
  // numeric llega como string desde PostgREST
  return data.map((r) => ({ ...r, budget: Number(r.budget) }));
}

export const receivedBookingRequestsQueryKey = (artistId: string) =>
  ['booking-requests', 'received', artistId] as const;

export function useReceivedBookingRequests(artistId: string) {
  return useQuery({
    queryKey: receivedBookingRequestsQueryKey(artistId),
    queryFn: () => getReceivedBookingRequests(artistId),
  });
}

// Cambia el estado. Si la RLS no deja, PostgREST devuelve 0 filas: se trata como error de permisos.
export async function updateBookingRequestStatus(id: string, status: BookingRequestStatus): Promise<void> {
  const { data, error } = await supabase
    .from('booking_requests')
    .update({ status })
    .eq('id', id)
    .select('id');
  if (error) throw error;
  if (!data || data.length === 0) {
    throw { code: '42501', message: 'No tienes permiso para gestionar esta solicitud.' };
  }
}

export function useUpdateBookingRequestStatus(artistId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingRequestStatus }) =>
      updateBookingRequestStatus(id, status),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: receivedBookingRequestsQueryKey(artistId) }),
  });
}
