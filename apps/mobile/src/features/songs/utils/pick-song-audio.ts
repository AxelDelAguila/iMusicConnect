import * as DocumentPicker from 'expo-document-picker';

import type { AudioMimeType, SongAudioAsset } from '../types/song';
import {
    AUDIO_MIME_TYPES,
    MAX_AUDIO_BYTES,
    MAX_AUDIO_DURATION,
    songAudioSchema,
} from '../schemas/create-song';

import { getAudioDuration } from './get-audio-duration';

const MIME_BY_EXTENSION: Record<string, AudioMimeType> = {
    mp3: 'audio/mpeg',
    m4a: 'audio/mp4',
    wav: 'audio/wav',
};

export async function pickSongAudio(): Promise<SongAudioAsset | null> {
    const result = await DocumentPicker.getDocumentAsync({
        type: 'audio/*',
        multiple: false,
        copyToCacheDirectory: true,
    });

    if (result.canceled) {
        return null;
    }

    const asset = result.assets[0];

    if (!asset) {
        throw new Error('No se ha seleccionado ningún archivo.');
    }

    const extension = asset.name.split('.').pop()?.toLowerCase() ?? '';
    const mimeType = MIME_BY_EXTENSION[extension];

    if (!mimeType) {
        throw new Error('Selecciona un archivo MP3, M4A o WAV.');
    }

    const reportedMime = asset.mimeType === 'audio/vnd.wave'
        ? 'audio/wav'
        : asset.mimeType;

    if (
        reportedMime &&
        reportedMime !== 'application/octet-stream' &&
        !AUDIO_MIME_TYPES.some(type => type === reportedMime)
    ) {
        throw new Error('El formato del archivo no es compatible.');
    }

    if (asset.size === undefined || asset.size <= 0) {
        throw new Error('No se ha podido determinar el tamaño del audio.');
    }

    if (asset.size > MAX_AUDIO_BYTES) {
        throw new Error('El archivo no puede superar los 10 MB.');
    }

    const durationSeconds = await getAudioDuration(asset.uri);

    if (durationSeconds > MAX_AUDIO_DURATION) {
        throw new Error('El audio no puede superar los 30 segundos.');
    }

    return songAudioSchema.parse({
        uri: asset.uri,
        name: asset.name,
        mimeType,
        fileSize: asset.size,
        durationSeconds,
    });
}