import { useQuery } from '@tanstack/react-query';

import { supabase } from '@/lib/supabase';

import type { PostAuthor } from '../types/post';

export type LinkableEvent = { id: string; title: string; starts_at: string };

// Próximos eventos del autor para vincular al post:
// - artista: donde actúa (principal o adicional)
// - sala: los que se celebran en ella
export async function getLinkableEvents(author: Pick<PostAuthor, 'type' | 'id'>): Promise<LinkableEvent[]> {
  const now = new Date().toISOString();
  const { data, error } =
    author.type === 'artist'
      ? await supabase
          .rpc('get_artist_events', { p_artist_id: author.id })
          .select('id, title, starts_at')
          .gte('starts_at', now)
      : await supabase
          .from('events')
          .select('id, title, starts_at')
          .eq('venue_id', author.id)
          .gte('starts_at', now)
          .order('starts_at');

  if (error) throw error;
  // Cliente sin tipar: cast explícito hasta tener los tipos generados.
  return (data ?? []) as LinkableEvent[];
}

export function useLinkableEvents(author: Pick<PostAuthor, 'type' | 'id'>) {
  return useQuery({
    queryKey: ['posts', 'linkable-events', author.type, author.id],
    queryFn: () => getLinkableEvents(author),
  });
}
