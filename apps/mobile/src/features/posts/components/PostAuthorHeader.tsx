import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { TrashIcon } from '@/components/icons/UiIcons';
import { getInitials } from '@/features/artists/components/ArtistProfileHeader';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formatTimeAgo } from '../format';

interface Props {
  name: string;
  avatarUrl: string | null;
  // «Artista» o «Sala · Valencia» (ver authorSubtitle)
  subtitle: string;
  createdAt: string;
  // Solo artistas: tocar la foto o el nombre abre su perfil público
  onPress?: () => void;
  // Solo en el perfil propio: papelera para borrar
  onDelete?: () => void;
  deleteLabel?: string;
}

// Cabecera de una publicación o canción: foto, nombre con el tipo de autor debajo, hora y papelera.
export function PostAuthorHeader({
  name,
  avatarUrl,
  subtitle,
  createdAt,
  onPress,
  onDelete,
  deleteLabel = 'Borrar publicación',
}: Props) {
  return (
    <View style={styles.header}>
      <Pressable
        style={[styles.author, styles.flex]}
        onPress={onPress}
        disabled={!onPress}
        accessibilityRole={onPress ? 'link' : undefined}
        accessibilityLabel={onPress ? `Ver perfil de ${name}` : undefined}
      >
        {avatarUrl ? (
          <Image source={{ uri: avatarUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]}>
            <Text style={styles.initials}>{getInitials(name)}</Text>
          </View>
        )}
        <View style={styles.flex}>
          <Text style={typography.bodyMedium} numberOfLines={1}>
            {name}
          </Text>
          <Text style={[typography.body, styles.muted]} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
        <Text style={[typography.body, styles.muted]}>{formatTimeAgo(createdAt)}</Text>
      </Pressable>
      {onDelete ? (
        <Pressable onPress={onDelete} hitSlop={8} accessibilityRole="button" accessibilityLabel={deleteLabel}>
          <TrashIcon />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
  },
  author: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  avatarPlaceholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { ...typography.body, color: colors.white },
  muted: { opacity: 0.6 },
});
