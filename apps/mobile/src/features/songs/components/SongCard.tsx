import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { LinkIcon } from '@/components/icons/FormIcons';
import { TrashIcon } from '@/components/icons/UiIcons';
import { PillButton } from '@/components/ui/PillButton';
import { getInitials } from '@/features/artists/components/ArtistProfileHeader';
import { formatTimeAgo } from '@/features/posts/format';
import { colors } from '@/theme/colors';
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
}

export function SongCard({
  song,
  artistName,
  artistAvatarUrl,
  isPlaying,
  isLoading,
  onTogglePlayback,
  onOpenSpotify,
  onDelete,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.author}>
        {artistAvatarUrl ? (
          <Image
            source={{ uri: artistAvatarUrl }}
            style={styles.avatar}
          />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.initials}>
              {getInitials(artistName)}
            </Text>
          </View>
        )}

        <Text
          style={[typography.bodyMedium, styles.flex]}
          numberOfLines={1}
        >
          {artistName}
        </Text>

        <Text style={[typography.body, styles.muted]}>
          {formatTimeAgo(song.created_at)}
        </Text>

        {onDelete ? (
          <Pressable
            onPress={onDelete}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Borrar fragmento"
          >
            <TrashIcon />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.content}>
        <Text style={typography.bodyLarge}>
          {song.title}
        </Text>

        {song.description ? (
          <Text style={typography.body}>
            {song.description}
          </Text>
        ) : null}

        <PillButton
          label={
            isLoading
              ? 'Cargando audio...'
              : isPlaying
                ? 'Pausar'
                : 'Escuchar ahora'
          }
          outlined
          onPress={() => {
            if (!isLoading) onTogglePlayback();
          }}
          style={styles.listenButton}
        />

        {song.spotify_url ? (
          <Pressable
            style={styles.spotify}
            onPress={onOpenSpotify}
            accessibilityRole="link"
          >
            <LinkIcon />

            <Text style={typography.body}>
              Escuchar en Spotify
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  flex: { flex: 1 },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  avatarPlaceholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    ...typography.body,
    color: colors.white,
  },
  muted: { opacity: 0.6 },
  content: {
    padding: 16,
    gap: 16,
  },
  listenButton: {
    alignSelf: 'flex-start',
  },
  spotify: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 8,
  },
});