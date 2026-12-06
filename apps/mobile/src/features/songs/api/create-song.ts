import { useMutation, useQueryClient } from '@tanstack/react-query';

import { supabase } from '../../../lib/supabase';
import {
    createSongSchema,
    type CreateSongInput,
} from '../schemas/create-song';
import type { Song } from '../types/song';
import { uploadSongAudio, removeSongAudio } from './upload-song-audio';

export async function createSong(
    artistId: string,
    input: CreateSongInput
): Promise<Song> {
    const values = createSongSchema.parse(input);

    if (!values.audio) {
        throw new Error('Selecciona un archivo de audio.');
    }

    const { path, publicUrl } = await uploadSongAudio(
        artistId,
        values.audio
    );

    const { data, error } = await supabase
        .from('tracks')
        .insert({
            artist_profile_id: artistId,
            title: values.title,
            description: values.description || null,
            spotify_url: values.spotifyUrl || null,
            audio_url: publicUrl,
            duration_seconds: Math.ceil(values.audio.durationSeconds),
            is_snippet: true,
            album_id: null,
            track_number: null,
            is_premium: false,
        })
        .select()
        .single<Song>();

    if (error) {
        // Only remove the audio if the database confirms
        // that the insertion was rejected.
        if (/^(22|23|42)/.test(error.code)) {
            try {
                await removeSongAudio(path);
            } catch (cleanupError) {
                console.warn(
                    'No se ha podido eliminar el audio:',
                    cleanupError
                );
            }
        }

        throw error;
    }

    return data;
}

export function useCreateSong(artistId: string) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (input: CreateSongInput) =>
            createSong(artistId, input),

        retry: false,

        onSuccess: () => {
            void queryClient.invalidateQueries({
                queryKey: ['songs', artistId],
            });
        },
    });
}