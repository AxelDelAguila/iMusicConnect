import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import { escapeLike } from '@/utils/escape-like';

export type VenueOption = { id: string; name: string; address: string | null; city: string | null };

const MIN_CHARS = 2;
const LIMIT = 10;

// Buscador de salas registradas (cuando organiza un artista).
export async function searchVenues(term: string): Promise<VenueOption[]> {
  const { data, error } = await supabase
    .from('venues')
    .select('id, name, address, city')
    .ilike('name', `%${escapeLike(term)}%`)
    .order('name')
    .limit(LIMIT);

  if (error) throw error;
  return (data ?? []) as VenueOption[];
}

export function useSearchVenues(term: string) {
  const q = term.trim();
  return useQuery({
    queryKey: ['events', 'search-venues', q],
    queryFn: () => searchVenues(q),
    enabled: q.length >= MIN_CHARS,
    placeholderData: keepPreviousData,
  });
}
