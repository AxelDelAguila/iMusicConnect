import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useDebounce } from '@/hooks/use-debounce';

type Item = { id: string; title: string; subtitle?: string | null };

type Props<T> = {
  placeholder: string;
  useSearch: (term: string) => { data?: T[]; isFetching: boolean };
  toItem: (option: T) => Item;
  onSelect: (option: T) => void;
  excludeIds?: string[];
  disabled?: boolean;
};

// Input + resultados. Genérico para artistas y salas.
export function SearchList<T extends { id: string }>({
  placeholder, useSearch, toItem, onSelect, excludeIds = [], disabled,
}: Props<T>) {
  const [term, setTerm] = useState('');
  const debounced = useDebounce(term);
  const { data, isFetching } = useSearch(debounced);

  const results = (data ?? []).filter((o) => !excludeIds.includes(o.id));
  const showResults = debounced.trim().length >= 2;

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        value={term}
        onChangeText={setTerm}
        editable={!disabled}
        autoCorrect={false}
      />
      {isFetching && <ActivityIndicator size="small" />}
      {showResults && !isFetching && results.length === 0 && <Text style={styles.empty}>Sin resultados</Text>}
      {showResults &&
        results.map((o) => {
          const item = toItem(o);
          return (
            <Pressable
              key={o.id}
              style={styles.result}
              disabled={disabled}
              onPress={() => {
                onSelect(o);
                setTerm('');
              }}
            >
              <Text style={styles.title}>{item.title}</Text>
              {item.subtitle && <Text style={styles.subtitle}>{item.subtitle}</Text>}
            </Pressable>
          );
        })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10 },
  result: { paddingVertical: 8, paddingHorizontal: 4, borderBottomWidth: 1, borderColor: '#eee' },
  title: { fontWeight: '500' },
  subtitle: { color: '#777', fontSize: 12 },
  empty: { color: '#777' },
});
