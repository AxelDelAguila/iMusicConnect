import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

import { getInitials } from './ArtistProfileHeader';

interface Props {
  name: string;
  avatarUrl: string | null;
  onPress: () => void;
}

const AVATAR_SIZE = 88;

// Artista en la cuadrícula de «Cerca de mí»: foto redonda y nombre (diseño final).
// Sin foto se muestran sus iniciales.
export function ArtistAvatarTile({ name, avatarUrl, onPress }: Props) {
  return (
    <Pressable style={styles.tile} onPress={onPress} accessibilityRole="button" accessibilityLabel={name}>
      {avatarUrl ? (
        <Image source={{ uri: avatarUrl }} style={styles.avatar} />
      ) : (
        <View style={[styles.avatar, styles.placeholder]}>
          <Text style={styles.initials}>{getInitials(name)}</Text>
        </View>
      )}
      <Text style={styles.name} numberOfLines={2}>
        {name}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
  },
  placeholder: {
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    fontFamily: fonts.semiBold,
    fontSize: 28,
    color: colors.white,
  },
  name: {
    ...typography.bodyMedium,
    textAlign: 'center',
  },
});
