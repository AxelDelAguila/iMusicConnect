import { useQuery } from '@tanstack/react-query';

import { supabase } from '../../../lib/supabase';
import type { Song } from '../types/song';

export async function getArtistSongs(
    artistId: string
): Promise<Song[]> {
    const { data, error } = await supabase
        .from('tracks')
        .select(`
            id,
            artist_profile_id,
            title,
            description,
            audio_url,
            duration_seconds,
            spotify_url,
            is_snippet,
            created_at
        `)
        .eq('artist_profile_id', artistId)
        .eq('is_snippet', true)
        .order('created_at', { ascending: false })
        .returns<Song[]>();

    if (error) {
        throw error;
    }

    return data ?? [];
}

export function useArtistSongs(artistId: string) {
    return useQuery({
        queryKey: ['songs', artistId],
        queryFn: () => getArtistSongs(artistId),
        enabled: !!artistId,
    });
}