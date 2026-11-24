import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

interface Props {
  label: string;
  // Valor en una pastilla con borde («input» del diseño). Sin valor se pinta `children`
  value?: string;
  // Dato que no se puede cambiar aquí (correo): etiqueta y borde al 60 %
  muted?: boolean;
  children?: ReactNode;
}

// Dato del perfil con su etiqueta: «Correo», «Ubicación», «Artistas que sigues»…
export function ProfileField({ label, value, muted = false, children }: Props) {
  return (
    <View style={styles.field}>
      <Text style={[typography.bodyLarge, muted && styles.muted]}>{label}</Text>
      {value !== undefined ? (
        <View style={[styles.input, muted && styles.inputMuted]}>
          <Text style={[typography.bodyLarge, muted && styles.muted]} numberOfLines={1}>
            {value}
          </Text>
        </View>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: 50,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  inputMuted: { borderColor: 'rgba(12, 12, 13, 0.6)' },
  muted: { color: 'rgba(12, 12, 13, 0.6)' },
});
