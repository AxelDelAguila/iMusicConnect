import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

type Row = { id: string; genres: string[] | null };

// Géneros de varios eventos (nearby_map_points no los devuelve). Clave: id del evento.
async function getEventGenres(ids: readonly string[]): Promise<Record<string, string[]>> {
  const { data, error } = await supabase
    .from('events')
    .select('id, genres')
    .in('id', [...ids])
    .returns<Row[]>();

  if (error) throw error;
  return Object.fromEntries(data.map((row) => [row.id, row.genres ?? []]));
}

// Solo consulta si hay filtro de género: sin él no hace falta saber los géneros.
export function useEventGenres(ids: readonly string[], enabled: boolean) {
  const sorted = [...ids].sort();
  return useQuery({
    queryKey: ['events', 'genres', sorted],
    queryFn: () => getEventGenres(sorted),
    enabled: enabled && sorted.length > 0,
  });
}

/** ¿El evento tiene alguno de los géneros elegidos? (sin distinguir mayúsculas) */
export function matchesGenres(eventGenres: readonly string[] | undefined, selected: readonly string[]): boolean {
  if (selected.length === 0) return true;
  if (!eventGenres) return false;
  const wanted = new Set(selected.map((genre) => genre.toLowerCase()));
  return eventGenres.some((genre) => wanted.has(genre.toLowerCase()));
}
