import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { ConfirmSheet } from '@/components/ConfirmSheet';
import { useToast } from '@/components/ToastProvider';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { useDeleteSong } from '../api/delete-song';
import { useArtistSongs } from '../api/get-artist-songs';
import type { Song } from '../types/song';
import { useAudioPlayback } from '../hooks/useAudioPlayback';
import { isValidSpotifyUrl } from '../schemas/create-song';
import { SongCard } from './SongCard';

interface Props {
    artistId: string;
    artistName: string;
    artistAvatarUrl: string | null;
    // Perfil propio: cada fragmento tiene la opción de borrarlo
    canDelete?: boolean;
    // Perfil propio: tocar el autor abre el perfil público del artista
    onPressAuthor?: () => void;
}

export function ArtistSongs({
    artistId,
    artistName,
    artistAvatarUrl,
    canDelete = false,
    onPressAuthor,
}: Props) {
    const songs = useArtistSongs(artistId);
    const playback = useAudioPlayback();
    const { showToast } = useToast();
    const deleteSong = useDeleteSong(artistId);
    // Fragmento pendiente de confirmar su borrado
    const [toDelete, setToDelete] = useState<Song | null>(null);

    function confirmDelete() {
        const song = toDelete;
        setToDelete(null);
        if (!song) return;
        if (playback.activeSongId === song.id) playback.stop();
        deleteSong.mutate(song, {
            onSuccess: () => showToast('Fragmento eliminado.'),
            onError: () => showToast('No se ha podido borrar el fragmento. Inténtalo de nuevo.'),
        });
    }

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

            {songs.data.map((song) => {
                const isActive = playback.activeSongId === song.id;

                return (
                        <SongCard
                            key={song.id}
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
                            onPressAuthor={onPressAuthor}
                            onDelete={
                                canDelete && !deleteSong.isPending
                                    ? () => setToDelete(song)
                                    : undefined
                            }
                        />
                );
            })}

            <ConfirmSheet
                visible={toDelete !== null}
                title="¿Borrar este fragmento?"
                message="Se eliminará de tu perfil y ningún usuario podrá escucharlo. Esta acción no se puede deshacer."
                confirmLabel="Borrar"
                onConfirm={confirmDelete}
                onCancel={() => setToDelete(null)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    // Mismas tarjetas que las publicaciones: el hueco basta para separarlas
    list: { gap: 16 },
    error: {
        color: colors.danger,
    },
});