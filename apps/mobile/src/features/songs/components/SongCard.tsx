import { StyleSheet, Text, View } from 'react-native';

import { LinkIcon, MusicNoteIcon } from '@/components/icons/FormIcons';
import { PillButton } from '@/components/ui/PillButton';
import { postCardFrame } from '@/features/posts/components/card-style';
import { PostAuthorHeader } from '@/features/posts/components/PostAuthorHeader';
import { authorSubtitle } from '@/features/posts/format';
import { typography } from '@/theme/typography';

import type { Song } from '../types/song';

interface Props {
  song: Song;
  artistName: string;
  artistAvatarUrl: string | null;
  isPlaying: boolean;
  isLoading: boolean;
  onTogglePlayback: () => void;
  onOpenSpotify: () => void;
  // Solo en el perfil propio: muestra la papelera para borrar el fragmento
  onDelete?: () => void;
  // Tocar la foto o el nombre abre el perfil público del artista (desde el perfil propio)
  onPressAuthor?: () => void;
}

// Canción publicada: misma tarjeta que una publicación, con el audio y el enlace
// de Spotify como botones abajo («Escuchar canción» y «Link»).
export function SongCard({
  song,
  artistName,
  artistAvatarUrl,
  isPlaying,
  isLoading,
  onTogglePlayback,
  onOpenSpotify,
  onDelete,
  onPressAuthor,
}: Props) {
  return (
    <View style={postCardFrame}>
      <PostAuthorHeader
        name={artistName}
        avatarUrl={artistAvatarUrl}
        subtitle={authorSubtitle('artist')}
        createdAt={song.created_at}
        onPress={onPressAuthor}
        onDelete={onDelete}
        deleteLabel="Borrar fragmento"
      />

      <View style={styles.content}>
        <Text style={typography.bodyLarge}>{song.title}</Text>
        {song.description ? <Text style={typography.body}>{song.description}</Text> : null}
      </View>

      <View style={styles.actions}>
        <PillButton
          label={isLoading ? 'Cargando audio…' : isPlaying ? 'Pausar' : 'Escuchar canción'}
          accent
          icon={<MusicNoteIcon />}
          onPress={() => {
            if (!isLoading) onTogglePlayback();
          }}
        />
        {song.spotify_url ? (
          <PillButton label="Link" accent icon={<LinkIcon />} onPress={onOpenSpotify} />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 16, gap: 16 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16 },
});
