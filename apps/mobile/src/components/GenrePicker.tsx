import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MUSIC_GENRES, MAX_GENRES } from '@/constants/music-genres';
import { colors } from '@/theme/colors';

type Props = {
  value: string[];
  onChange: (genres: string[]) => void;
  disabled?: boolean;
  error?: string;
};

/** Selección múltiple de géneros, compartida por el alta de eventos y la edición de artista. */
export function GenrePicker({ value, onChange, disabled, error }: Props) {
  function toggle(genre: string) {
    if (value.includes(genre)) {
      onChange(value.filter((item) => item !== genre));
    } else if (value.length < MAX_GENRES) {
      onChange([...value, genre]);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Géneros musicales (opcional)</Text>
      <View style={styles.chips}>
        {MUSIC_GENRES.map((genre) => {
          const selected = value.includes(genre.value);
          return (
            <Pressable
              key={genre.value}
              disabled={disabled}
              onPress={() => toggle(genre.value)}
              style={[styles.chip, selected && styles.chipSelected]}
              accessibilityRole="button"
              accessibilityState={{ selected }}
            >
              <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{genre.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={styles.hint}>{value.length}/{MAX_GENRES} seleccionados · Puedes elegir varios</Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontWeight: '600', color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  chipSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  chipText: { color: colors.text, fontSize: 14 },
  chipTextSelected: { color: colors.white },
  hint: { fontSize: 12, color: colors.textMuted },
  error: { fontSize: 12, color: colors.error },
});
