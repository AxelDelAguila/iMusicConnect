import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../../../theme/colors';

interface FollowButtonProps {
  isFollowing: boolean;
  onPress: () => void;
  /** «glass»: «Siguiendo» en cristal blanco, para el fondo naranja de Home. */
  variant?: 'default' | 'glass';
}

// Botón "+ Seguir" / "✓ Siguiendo" de los perfiles
export function FollowButton({ isFollowing, onPress, variant = 'default' }: FollowButtonProps) {
  const glass = variant === 'glass' && isFollowing;
  return (
    <Pressable
      style={[styles.button, isFollowing && (glass ? styles.buttonGlass : styles.buttonActive)]}
      onPress={onPress}
      accessibilityRole="button"
    >
      {glass ? (
        <Text style={[styles.text, styles.textGlass]} numberOfLines={1} ellipsizeMode="clip">
          <Text style={styles.checkGlass}>✓</Text>
          {' Siguiendo'}
        </Text>
      ) : (
        <Text style={[styles.text, isFollowing && styles.textActive]}>
          {isFollowing ? '✓ Siguiendo' : '+ Seguir'}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
    backgroundColor: colors.accent,
  },
  buttonActive: {
    backgroundColor: colors.successBackground,
  },
  buttonGlass: {
    backgroundColor: colors.navGlass,
    paddingHorizontal: 12,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  textActive: {
    color: colors.success,
  },
  textGlass: {
    color: colors.ink,
  },
  checkGlass: {
    color: colors.accent,
  },
});
