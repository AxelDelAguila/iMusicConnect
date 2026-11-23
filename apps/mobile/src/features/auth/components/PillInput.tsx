import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

type Props = TextInputProps & {
  // Campo obligatorio vacío tras intentar enviar: borde rojo y aviso debajo
  showRequired?: boolean;
};

// Campo de las pantallas de acceso (diseño «INICIO»): pastilla con borde negro.
export function PillInput({ showRequired = false, style, ...inputProps }: Props) {
  return (
    <View style={styles.field}>
      <TextInput
        style={[typography.bodyLarge, styles.input, showRequired && styles.inputError, style]}
        placeholderTextColor={colors.ink}
        accessibilityLabel={inputProps.placeholder}
        {...inputProps}
      />
      {showRequired ? <Text style={[typography.body, styles.error]}>Este campo es obligatorio</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  input: {
    borderWidth: 1,
    borderColor: colors.ink,
    borderRadius: 100,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  inputError: { borderColor: colors.danger },
  error: { color: colors.danger, paddingHorizontal: 24 },
});
