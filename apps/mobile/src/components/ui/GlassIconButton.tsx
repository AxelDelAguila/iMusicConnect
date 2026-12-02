import { BlurView } from 'expo-blur';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { colors } from '@/theme/colors';

interface Props {
  icon: ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
  disabled?: boolean;
}

// «botón icono» del diseño: círculo translúcido y desenfocado sobre una foto (volver, etc.)
export function GlassIconButton({
  icon,
  onPress,
  accessibilityLabel,
  disabled = false,
}: Props) {
  return (
    <Pressable
      style={[styles.button, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      hitSlop={8}
    >
      <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
      {/* Envuelto: en web, el desenfoque (absoluto) se pintaría encima de un icono suelto */}
      <View>{icon}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignSelf: 'flex-start',
    padding: 8,
    borderRadius: 50,
    overflow: 'hidden',
    backgroundColor: colors.navGlass,
    // 0 4 4 rgba(0,0,0,0.1)
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  disabled: {
    opacity: 0.5,
  },
});