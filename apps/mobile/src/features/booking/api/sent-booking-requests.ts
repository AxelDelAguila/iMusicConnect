import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { BookingRequestStatus } from './received-booking-requests';

export type SentBookingRequest = {
  id: string;
  artist_profile_id: string;
  artist_name: string | null;
  event_date: string;
  budget: number;
  message: string;
  status: BookingRequestStatus;
  created_at: string;
  updated_at: string;
};

type Row = Omit<SentBookingRequest, 'artist_name'> & {
  artist_profiles: { name: string } | null;
};

// Solicitudes de contratación que ha enviado el usuario, de la más reciente a la más antigua.
// La RLS (requester_user_id = auth.uid()) ya limita las filas; el filtro evita que un
// gestor de artista vea aquí también las que ha recibido.
export async function getSentBookingRequests(userId: string): Promise<SentBookingRequest[]> {
  const { data, error } = await supabase
    .from('booking_requests')
    .select(
      'id, artist_profile_id, event_date, budget, message, status, created_at, updated_at, artist_profiles(name)',
    )
    .eq('requester_user_id', userId)
    .order('created_at', { ascending: false })
    .returns<Row[]>();
  if (error) throw error;
  return data.map(({ artist_profiles, ...r }) => ({
    ...r,
    budget: Number(r.budget),
    artist_name: artist_profiles?.name ?? null,
  }));
}

export const sentBookingRequestsQueryKey = (userId: string) => ['booking-requests', 'sent', userId] as const;

export function useSentBookingRequests(userId: string | undefined) {
  return useQuery({
    queryKey: sentBookingRequestsQueryKey(userId ?? ''),
    queryFn: () => getSentBookingRequests(userId!),
    enabled: !!userId,
  });
}
