import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { FollowButton } from '../../follows/components/FollowButton';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

import { getInitials } from './ArtistProfileHeader';

interface Props {
  name: string;
  avatarUrl: string | null;
  onPress: () => void;
  /** Géneros y distancia, cuando vienen de «Cerca de mí». */
  subtitle?: string;
  isFollowing?: boolean;
  onToggleFollow?: () => void;
}

const AVATAR_SIZE = 88;

// Artista en la cuadrícula de «Cerca de mí»: foto redonda, nombre y seguir (diseño final + main).
// Sin foto se muestran sus iniciales.
export function ArtistAvatarTile({
  name,
  avatarUrl,
  onPress,
  subtitle,
  isFollowing = false,
  onToggleFollow,
}: Props) {
  return (
    <View style={styles.tile}>
      <Pressable style={styles.avatarButton} onPress={onPress} accessibilityRole="button" accessibilityLabel={name}>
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
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </Pressable>
      {onToggleFollow ? (
        // El botón puede ocupar el hueco entre columnas para que «✓ Siguiendo» quepa entero
        <View style={styles.followSlot}>
          <FollowButton isFollowing={isFollowing} onPress={onToggleFollow} variant="glass" />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  followSlot: {
    alignSelf: 'stretch',
    marginHorizontal: -12,
    alignItems: 'center',
  },
  avatarButton: {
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
  subtitle: {
    ...typography.body,
    textAlign: 'center',
  },
});
