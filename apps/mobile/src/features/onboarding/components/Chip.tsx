import { Pressable, StyleSheet, Text } from 'react-native';

import { onboardingColors, onboardingText } from '@/theme/onboarding';

interface Props {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** Se muestra atenuada y no se puede pulsar (p. ej. al llegar al máximo de géneros). */
  disabled?: boolean;
}

// Opción seleccionable: seleccionada = píldora blanca; sin seleccionar = solo el texto.
export function Chip({ label, selected, onPress, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[styles.chip, selected && styles.selected, disabled && styles.disabled]}
    >
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 40, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: onboardingColors.white },
  disabled: { opacity: 0.4 },
  label: onboardingText.body,
});
