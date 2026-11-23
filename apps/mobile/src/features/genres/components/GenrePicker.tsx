import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { GENRES, type Genre } from '../genres';

type Props = {
  value: Genre | null;
  onChange: (genre: Genre) => void;
  otherText: string;
  onChangeOtherText: (text: string) => void;
  error?: string;
  otherError?: string;
  disabled?: boolean;
};

// Lista de géneros para elegir uno solo (UT 976). El elegido se ve relleno.
// Con "Otro" aparece un campo para escribir el género.
export function GenrePicker({ value, onChange, otherText, onChangeOtherText, error, otherError, disabled }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Género</Text>
      <View style={styles.chips}>
        {GENRES.map((g) => {
          const selected = g.value === value;
          return (
            <Pressable
              key={g.value}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => onChange(g.value)}
              disabled={disabled}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected, disabled }}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{g.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      {value === 'otro' && (
        <>
          <TextInput
            style={[styles.input, otherError ? styles.inputError : null]}
            placeholder="Escribe el género (p. ej. Cumbia)"
            value={otherText}
            onChangeText={onChangeOtherText}
            editable={!disabled}
          />
          {otherError ? <Text style={styles.error}>{otherError}</Text> : null}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#ccc', borderRadius: 16, paddingVertical: 6, paddingHorizontal: 12 },
  chipSelected: { backgroundColor: '#2F2F3A', borderColor: '#2F2F3A' },
  chipText: { color: '#1F2430' },
  chipTextSelected: { color: '#fff', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  inputError: { borderColor: '#c00' },
  error: { color: '#c00' },
});
