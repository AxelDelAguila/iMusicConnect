import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

interface Props {
  label: string;
  onPress: () => void;
  // dark: pastilla negra (acción principal). light: pastilla blanca (secundaria, p. ej. «Poner reseña»).
  // danger: texto rojo con borde del mismo color, sin fondo («Cerrar sesión»)
  variant?: 'dark' | 'light' | 'danger';
  // A todo el ancho (por defecto) o ajustado a su contenido («Saber más» del evento)
  compact?: boolean;
  icon?: ReactNode;
  disabled?: boolean;
  loading?: boolean;
}

// «boton cta» del diseño.
export function CtaButton({
  label,
  onPress,
  variant = 'dark',
  compact = false,
  icon,
  disabled = false,
  loading = false,
}: Props) {
  const inactive = disabled || loading;
  const dark = variant === 'dark';
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        variant === 'dark' && styles.dark,
        variant === 'light' && styles.light,
        variant === 'danger' && styles.danger,
        compact && styles.compact,
        (pressed || inactive) && styles.dimmed,
      ]}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={dark ? colors.white : colors.ink} />
      ) : (
        <>
          {icon}
          <Text style={[typography.bodyLarge, dark && styles.darkLabel, variant === 'danger' && styles.dangerLabel]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 40,
    marginVertical: 4,
    borderRadius: 100,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dark: { backgroundColor: colors.ink },
  light: { backgroundColor: colors.card },
  danger: { borderWidth: 1, borderColor: colors.danger },
  compact: {
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
  },
  dimmed: { opacity: 0.7 },
  darkLabel: { color: colors.white },
  dangerLabel: { color: colors.danger },
});
