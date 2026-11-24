import { Pressable, StyleSheet, Text } from 'react-native';

import { onboardingColors, onboardingText } from '@/theme/onboarding';

interface Props {
  label: string;
  onPress: () => void;
  /** primary: negro con texto blanco. outline: borde blanco con texto oscuro. */
  variant?: 'primary' | 'outline';
  disabled?: boolean;
}

// Botón "cta" del diseño: 361x48 (con 4px de margen), píldora de 40px de alto.
export function PillButton({ label, onPress, variant = 'primary', disabled = false }: Props) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.touch, (disabled || pressed) && styles.dim]}
    >
      <Text style={[styles.pill, primary ? styles.primary : styles.outline, primary && styles.primaryLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touch: { paddingVertical: 4, alignSelf: 'stretch' },
  dim: { opacity: 0.6 },
  pill: {
    ...onboardingText.body,
    height: 40,
    lineHeight: 40,
    textAlign: 'center',
    borderRadius: 100,
    overflow: 'hidden',
  },
  primary: { backgroundColor: onboardingColors.text },
  primaryLabel: { color: onboardingColors.white },
  outline: { borderWidth: 1, borderColor: onboardingColors.white },
});
