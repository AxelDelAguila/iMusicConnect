import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../../../theme/colors';

interface FollowButtonProps {
  isFollowing: boolean;
  onPress: () => void;
  size?: 'normal' | 'small';
}

// Botón "+ Seguir" / "✓ Siguiendo", igual en el perfil y en las tarjetas de artista
export function FollowButton({ isFollowing, onPress, size = 'normal' }: FollowButtonProps) {
  return (
    <Pressable
      style={[styles.button, size === 'small' && styles.buttonSmall, isFollowing && styles.buttonActive]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Text style={[styles.text, size === 'small' && styles.textSmall, isFollowing && styles.textActive]}>
        {isFollowing ? '✓ Siguiendo' : '+ Seguir'}
      </Text>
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
  buttonSmall: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  buttonActive: {
    backgroundColor: colors.successBackground,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  textSmall: {
    fontSize: 12,
  },
  textActive: {
    color: colors.success,
  },
});