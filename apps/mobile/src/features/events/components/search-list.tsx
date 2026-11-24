import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useDebounce } from '@/hooks/use-debounce';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formStyles, PLACEHOLDER } from './form-ui';

type Item = { id: string; title: string; subtitle?: string | null };

type Props<T> = {
  placeholder: string;
  useSearch: (term: string) => { data?: T[]; isFetching: boolean };
  toItem: (option: T) => Item;
  onSelect: (option: T) => void;
  excludeIds?: string[];
  disabled?: boolean;
};

// Buscador en pastilla + resultados en tarjeta blanca. Genérico para artistas y salas.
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
        style={[typography.bodyLarge, formStyles.pillInput]}
        placeholder={placeholder}
        placeholderTextColor={PLACEHOLDER}
        accessibilityLabel={placeholder}
        value={term}
        onChangeText={setTerm}
        editable={!disabled}
        autoCorrect={false}
      />
      {isFetching ? <ActivityIndicator color={colors.ink} /> : null}
      {showResults && !isFetching && results.length === 0 ? (
        <Text style={[typography.body, styles.empty]}>Sin resultados</Text>
      ) : null}
      {showResults && results.length > 0 ? (
        <View style={styles.results}>
          {results.map((o, i) => {
            const item = toItem(o);
            return (
              <Pressable
                key={o.id}
                style={({ pressed }) => [styles.result, i > 0 && styles.separator, pressed && styles.pressed]}
                disabled={disabled}
                accessibilityRole="button"
                onPress={() => {
                  onSelect(o);
                  setTerm('');
                }}
              >
                <Text style={typography.bodyMedium}>{item.title}</Text>
                {item.subtitle ? <Text style={[typography.body, styles.subtitle]}>{item.subtitle}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  results: { backgroundColor: colors.card, borderRadius: 20, overflow: 'hidden' },
  result: { paddingVertical: 12, paddingHorizontal: 16, gap: 2 },
  separator: { borderTopWidth: 1, borderTopColor: 'rgba(12, 12, 13, 0.1)' },
  pressed: { opacity: 0.6 },
  subtitle: { opacity: 0.6 },
  empty: { paddingHorizontal: 16, opacity: 0.7 },
});
