import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

export type LinkableEvent = { id: string; title: string; starts_at: string };

// Próximos eventos del artista (principal o adicional) para vincular al post.
export async function getLinkableEvents(artistId: string): Promise<LinkableEvent[]> {
  const { data, error } = await supabase
    .rpc('get_artist_events', { p_artist_id: artistId })
    .select('id, title, starts_at')
    .gte('starts_at', new Date().toISOString());

  if (error) throw error;
  // Cliente sin tipar: cast explícito hasta tener los tipos generados.
  return (data ?? []) as LinkableEvent[];
}

export function useLinkableEvents(artistId: string) {
  return useQuery({
    queryKey: ['posts', 'linkable-events', artistId],
    queryFn: () => getLinkableEvents(artistId),
  });
}
