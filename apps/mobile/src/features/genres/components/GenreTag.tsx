import { StyleSheet, Text, View } from 'react-native';

type Props = {
  genres: string[] | null;
};

// Etiquetas con el género de un evento. No muestra nada si no tiene (eventos anteriores).
export function GenreTag({ genres }: Props) {
  const list = (genres ?? []).filter((g) => g.trim() !== '');
  if (list.length === 0) return null;

  return (
    <View style={styles.row}>
      {list.map((genre) => (
        <View key={genre} style={styles.tag}>
          <Text style={styles.text}>{genre}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: {
    backgroundColor: '#EEF0F5',
    borderRadius: 12,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  text: { fontSize: 13, fontWeight: '600', color: '#2F2F3A' },
});
