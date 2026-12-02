import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useArtistSongs } from '../api/get-artist-songs';
import { useAudioPlayback } from '../hooks/useAudioPlayback';
import { isValidSpotifyUrl } from '../schemas/create-song';
import { SongCard } from './SongCard';

interface Props {
    artistId: string;
    artistName: string;
    artistAvatarUrl: string | null;
}

export function ArtistSongs({
    artistId,
    artistName,
    artistAvatarUrl,
}: Props) {
    const songs = useArtistSongs(artistId);
    const playback = useAudioPlayback();
    const { showToast } = useToast();

    async function openSpotify(url: string) {
        if (!isValidSpotifyUrl(url)) {
            showToast('El enlace de Spotify no es válido.');
            return;
        }

        try {
            playback.stop();
            await Linking.openURL(url);
        } catch {
            showToast('No se ha podido abrir el enlace de Spotify.');
        }
    }

    if (songs.isLoading) {
        return <ActivityIndicator color={colors.ink} />;
    }

    if (songs.isError) {
        return (
            <Pressable
                onPress={() => void songs.refetch()}
                accessibilityRole="button"
            >
                <Text style={typography.bodyLarge}>
                    No se pudieron cargar las canciones. Toca para reintentar.
                </Text>
            </Pressable>
        );
    }

    if (!songs.data?.length) {
        return (
            <Text style={typography.bodyLarge}>
                Este artista aún no ha subido audio.
            </Text>
        );
    }

    return (
        <View style={styles.list}>
            {playback.error ? (
                <Text style={[typography.body, styles.error]}>
                    {playback.error}
                </Text>
            ) : null}

            {songs.data.map((song, index) => {
                const isActive = playback.activeSongId === song.id;

                return (
                    <View key={song.id} style={styles.list}>
                        {index > 0 ? <View style={styles.divider} /> : null}

                        <SongCard
                            song={song}
                            artistName={artistName}
                            artistAvatarUrl={artistAvatarUrl}
                            isPlaying={isActive && playback.isPlaying}
                            isLoading={isActive && playback.isLoading}
                            onTogglePlayback={() => playback.togglePlayback(song)}
                            onOpenSpotify={() => {
                                if (song.spotify_url) {
                                    void openSpotify(song.spotify_url);
                                }
                            }}
                        />
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    list: { gap: 24 },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
    },
    error: {
        color: colors.danger,
    },
});