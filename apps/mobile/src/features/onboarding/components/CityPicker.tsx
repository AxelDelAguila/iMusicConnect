import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { usePlaceSearch, type Place } from '@/hooks/usePlaceSearch';
import { onboardingColors, onboardingText } from '@/theme/onboarding';

interface Props {
  value: Place | null;
  onChange: (place: Place) => void;
}

const MIN_QUERY_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 350;

// Desplegable "Encuentra tu ciudad": abre un buscador con autocompletado
// (el mismo servicio que usa el buscador del mapa).
export function CityPicker({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const { results, state, search, clear } = usePlaceSearch();

  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) {
      clear();
      return;
    }
    const timer = setTimeout(() => void search(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, search, clear]);

  const close = () => {
    setOpen(false);
    setQuery('');
    clear();
  };

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} style={styles.select}>
        <Text style={styles.selectLabel} numberOfLines={1}>
          {value?.label ?? 'Encuentra tu ciudad'}
        </Text>
        <View style={styles.chevron} />
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={close}>
        {/* El Modal vive fuera del árbol principal: necesita su propio provider para conocer el notch. */}
        <SafeAreaProvider>
          <SafeAreaView style={styles.modal}>
            <View style={styles.header}>
              <TextInput
                style={styles.search}
                value={query}
                onChangeText={setQuery}
                placeholder="Busca tu ciudad"
                placeholderTextColor={onboardingColors.text}
                autoFocus
                autoCorrect={false}
              />
              <Pressable accessibilityRole="button" onPress={close}>
                <Text style={onboardingText.body}>Cerrar</Text>
              </Pressable>
            </View>
            {state === 'loading' && <ActivityIndicator style={styles.status} color={onboardingColors.text} />}
            {state === 'error' && <Text style={[onboardingText.body, styles.status]}>No se ha podido buscar. Inténtalo de nuevo.</Text>}
            {state === 'done' && results.length === 0 && <Text style={[onboardingText.body, styles.status]}>Sin resultados</Text>}
            <FlatList
              data={results}
              keyExtractor={(place) => `${place.label}-${place.coords.latitude}-${place.coords.longitude}`}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  style={styles.row}
                  onPress={() => {
                    onChange(item);
                    close();
                  }}
                >
                  <Text style={onboardingText.body}>{item.label}</Text>
                </Pressable>
              )}
            />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  select: {
    minHeight: 48,
    paddingHorizontal: 24,
    borderRadius: 100,
    backgroundColor: onboardingColors.white,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectLabel: { ...onboardingText.body, flex: 1 },
  // Flecha hacia abajo dibujada con un cuadrado girado (sin depender de librerías de iconos)
  chevron: {
    width: 9,
    height: 9,
    marginTop: -4,
    borderRightWidth: 2,
    borderBottomWidth: 2,
    borderColor: onboardingColors.text,
    transform: [{ rotate: '45deg' }],
  },
  modal: { flex: 1, backgroundColor: onboardingColors.orange01 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 },
  search: {
    ...onboardingText.body,
    flex: 1,
    minHeight: 49,
    paddingHorizontal: 24,
    borderRadius: 100,
    backgroundColor: onboardingColors.white,
  },
  status: { textAlign: 'center', padding: 16 },
  row: { paddingHorizontal: 24, paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: onboardingColors.white },
});
