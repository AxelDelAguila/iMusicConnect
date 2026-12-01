import { randomUUID } from 'expo-crypto';

import { supabase } from '../../../lib/supabase';
import type { AudioMimeType, SongAudioAsset } from '../types/song';
import { MAX_AUDIO_BYTES } from '../schemas/create-song';

const BUCKET = 'track-audio';

const EXT: Record<AudioMimeType, string> = {
    'audio/mpeg': 'mp3',
    'audio/mp4': 'm4a',
    'audio/x-m4a': 'm4a',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav',
};

export async function uploadSongAudio(
    artistId: string,
    asset: SongAudioAsset
): Promise<{ path: string; publicUrl: string }> {
    const path = `${artistId}/${randomUUID()}.${EXT[asset.mimeType]}`;

    const response = await fetch(asset.uri);
    const body = await response.arrayBuffer();

    if (body.byteLength === 0) {
        throw new Error('El archivo de audio está vacío.');
    }

    if (body.byteLength > MAX_AUDIO_BYTES) {
        throw new Error('El archivo no puede superar los 10 MB.');
    }

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, body, {
            contentType: asset.mimeType,
            upsert: false,
        });

    if (error) {
        throw error;
    }

    const { data } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(path);

    return {
        path,
        publicUrl: data.publicUrl,
    };
}

export async function removeSongAudio(path: string): Promise<void> {
    const { error } = await supabase.storage
        .from(BUCKET)
        .remove([path]);

    if (error) {
        throw error;
    }
}