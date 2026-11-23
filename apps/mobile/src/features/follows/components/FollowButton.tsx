import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../../../theme/colors';

interface FollowButtonProps {
  isFollowing: boolean;
  onPress: () => void;
}

// Botón "+ Seguir" / "✓ Siguiendo" de los perfiles
export function FollowButton({ isFollowing, onPress }: FollowButtonProps) {
  return (
    <Pressable
      style={[styles.button, isFollowing && styles.buttonActive]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Text style={[styles.text, isFollowing && styles.textActive]}>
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
  buttonActive: {
    backgroundColor: colors.successBackground,
  },
  text: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  textActive: {
    color: colors.success,
  },
});