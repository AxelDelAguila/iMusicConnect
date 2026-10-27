import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Organizer } from '../types/event';

type Props = {
  organizers: Organizer[] | undefined;
  isLoading: boolean;
  value: Organizer | null;
  onChange: (organizer: Organizer) => void;
  disabled?: boolean;
};

export function OrganizerPicker({ organizers, isLoading, value, onChange, disabled }: Props) {
  if (isLoading) return <ActivityIndicator />;

  if (!organizers?.length) {
    return <Text>No gestionas ningún artista ni sala (necesitas rol owner o admin).</Text>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>¿Quién organiza?</Text>
      <View style={styles.chips}>
        {organizers.map((o) => {
          const selected = value?.type === o.type && value.id === o.id;
          return (
            <Pressable
              key={`${o.type}-${o.id}`}
              disabled={disabled}
              onPress={() => onChange(o)}
              style={[styles.chip, selected && styles.chipSelected]}
            >
              <Text style={selected && styles.textSelected}>
                {o.type === 'artist' ? '🎤' : '🏛️'} {o.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  label: { fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, borderWidth: 1, borderColor: '#ccc' },
  chipSelected: { backgroundColor: '#111', borderColor: '#111' },
  textSelected: { color: '#fff' },
});
