import { createAudioPlayer } from 'expo-audio';

const AUDIO_LOAD_TIMEOUT_MS = 10000;
const AUDIO_CHECK_INTERVAL_MS = 100;

export async function getAudioDuration(uri: string): Promise<number> {
    const player = createAudioPlayer(uri);

    try {
        const startTime = Date.now();

        while (Date.now() - startTime < AUDIO_LOAD_TIMEOUT_MS) {
            if (
                player.isLoaded &&
                Number.isFinite(player.duration) &&
                player.duration > 0
            ) {
                return player.duration;
            }

            await new Promise<void>(resolve =>
                setTimeout(resolve, AUDIO_CHECK_INTERVAL_MS)
            );
        }

        throw new Error(
            'No se ha podido cargar el audio. Comprueba que el archivo sea válido.'
        );
    } finally {
        player.remove();
    }
}