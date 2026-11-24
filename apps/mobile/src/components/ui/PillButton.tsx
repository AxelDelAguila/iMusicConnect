import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

interface Props {
  label: string;
  onPress: () => void;
  // «marcado»: fondo blanco. Sin marcar: transparente (chips de filtros)
  selected?: boolean;
  // Botón suelto sobre el mapa: siempre blanco y con «sombra flotante»
  floating?: boolean;
  // «con borde»: transparente con borde negro (listas del perfil)
  outlined?: boolean;
  style?: StyleProp<ViewStyle>;
}

// «botón pastilla» del diseño: chips de filtros y botones secundarios.
export function PillButton({ label, onPress, selected = false, floating = false, outlined = false, style }: Props) {
  return (
    <Pressable
      style={[styles.pill, (selected || floating) && styles.filled, floating && styles.floating, outlined && styles.outlined, style]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={floating || outlined ? undefined : { selected }}
    >
      <Text style={typography.bodyLarge}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    backgroundColor: colors.card,
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.ink,
  },
  // «sombra flotante»: 0 2 4 rgba(0,0,0,0.25)
  floating: {
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
});
