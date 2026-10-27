import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';
import { escapeLike } from '@/utils/escape-like';

export type ArtistOption = { id: string; name: string; city: string | null };

const MIN_CHARS = 2;
const LIMIT = 10;

// Buscador de artistas para el cartel (principal o adicionales).
export async function searchArtists(term: string): Promise<ArtistOption[]> {
  const { data, error } = await supabase
    .from('artist_profiles')
    .select('id, name, city')
    .ilike('name', `%${escapeLike(term)}%`)
    .order('name')
    .limit(LIMIT);

  if (error) throw error;
  return (data ?? []) as ArtistOption[];
}

export function useSearchArtists(term: string) {
  const q = term.trim();
  return useQuery({
    queryKey: ['events', 'search-artists', q],
    queryFn: () => searchArtists(q),
    enabled: q.length >= MIN_CHARS,
    placeholderData: keepPreviousData,
  });
}
