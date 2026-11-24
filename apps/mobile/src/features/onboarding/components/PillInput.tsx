import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { onboardingColors, onboardingText } from '@/theme/onboarding';

interface Props extends TextInputProps {
  /** Muestra el campo en rojo con este mensaje debajo. */
  errorMessage?: string;
}

// Campo de texto del diseño: píldora de 49px con borde blanco de 1px.
export function PillInput({ errorMessage, style, ...inputProps }: Props) {
  return (
    <View style={styles.field}>
      <TextInput
        placeholderTextColor={onboardingColors.text}
        style={[styles.input, errorMessage ? styles.inputError : null, style]}
        {...inputProps}
      />
      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 4 },
  input: {
    ...onboardingText.body,
    minHeight: 49,
    paddingHorizontal: 24,
    paddingVertical: 0,
    borderWidth: 1,
    borderColor: onboardingColors.white,
    borderRadius: 100,
  },
  inputError: { borderColor: onboardingColors.error, borderWidth: 2 },
  error: { ...onboardingText.body, color: onboardingColors.error, paddingHorizontal: 24 },
});
