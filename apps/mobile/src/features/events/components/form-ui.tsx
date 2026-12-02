import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// Piezas compartidas del formulario de evento, con el estilo de «CREAR PUBLICACIÓN».

export const PLACEHOLDER = 'rgba(12, 12, 13, 0.6)';

export function Section({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <View style={formStyles.section}>
      <Text style={typography.bodyLarge}>{label}</Text>
      {children}
      {error ? <FieldError message={error} /> : null}
    </View>
  );
}

export function FieldError({ message }: { message: string }) {
  return <Text style={[typography.body, formStyles.error]}>{message}</Text>;
}

// «divisor»: línea blanca translúcida
export function Divider() {
  return <View style={formStyles.divider} />;
}

// Elemento elegido (sala, artista) en pastilla blanca, con ✕ para quitarlo
export function SelectedPill({ label, onRemove, disabled }: { label: string; onRemove?: () => void; disabled?: boolean }) {
  return (
    <View style={formStyles.selected}>
      <Text style={[typography.bodyLarge, formStyles.flex]} numberOfLines={1}>
        {label}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Quitar ${label}`}
          hitSlop={8}
        >
          <Text style={typography.bodyLarge}>✕</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export const formStyles = StyleSheet.create({
  flex: { flex: 1 },
  section: { gap: 8 },
  error: { color: colors.danger },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  // Texto sobre el degradado, sin caja (como título y mensaje de la publicación)
  input: { paddingVertical: 0 },
  multiline: { minHeight: 56, textAlignVertical: 'top' },
  // Campo en pastilla translúcida (buscadores, fechas), como los filtros del mapa
  pillInput: {
    height: 40,
    borderRadius: 100,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  selected: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    borderRadius: 100,
    paddingHorizontal: 16,
    backgroundColor: colors.card,
  },
  hint: { ...typography.body, opacity: 0.7 },
});
