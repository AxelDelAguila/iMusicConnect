import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { usePlaceSearch, type Place } from '../../../hooks/usePlaceSearch';
import type { Coordinates } from '../types';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelectPlace: (place: Place) => void;
  onUseMyLocation: () => void;
  /** Ubicación del usuario: las sugerencias cercanas salen primero. */
  near?: Coordinates;
}

const MIN_QUERY_LENGTH = 2;
const SEARCH_DEBOUNCE_MS = 350;

export function PlaceSearchModal({ visible, onClose, onSelectPlace, onUseMyLocation, near }: Props) {
  const [query, setQuery] = useState('');
  const { results, state, search, clear } = usePlaceSearch();

  // Sugerencias mientras se escribe: espera a que el usuario pare un momento
  // para no lanzar una búsqueda por cada tecla.
  useEffect(() => {
    if (query.trim().length < MIN_QUERY_LENGTH) {
      clear();
      return;
    }
    const timer = setTimeout(() => void search(query, near), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, near, search, clear]);

  const close = () => {
    setQuery('');
    clear();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={close}>
      {/* El Modal vive fuera del árbol principal: necesita su propio provider para conocer el notch. */}
      <SafeAreaProvider>
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <TextInput
              style={styles.input}
              value={query}
              onChangeText={setQuery}
              placeholder="Busca una ciudad o dirección"
              placeholderTextColor="#8A8F9C"
              autoFocus
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={() => void search(query, near)}
            />
            <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Cerrar">
              <Text style={styles.close}>Cancelar</Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.row}
            onPress={() => {
              onUseMyLocation();
              close();
            }}
          >
            <Text style={styles.rowTitle}>◎  Usar mi ubicación</Text>
          </Pressable>

          {state === 'loading' && <ActivityIndicator style={styles.status} />}
          {state === 'error' && (
            <Text style={styles.status}>No se pudo buscar. Revisa tu conexión e inténtalo de nuevo.</Text>
          )}
          {state === 'done' && results.length === 0 && (
            <Text style={styles.status}>Sin resultados para “{query.trim()}”.</Text>
          )}

          <FlatList
            data={results}
            keyboardShouldPersistTaps="handled"
            keyExtractor={(item, index) => `${item.coords.latitude},${item.coords.longitude},${index}`}
            renderItem={({ item }) => (
              <Pressable
                style={styles.row}
                onPress={() => {
                  onSelectPlace(item);
                  close();
                }}
              >
                <Text style={styles.rowTitle}>{item.label}</Text>
              </Pressable>
            )}
          />
        </SafeAreaView>
      </SafeAreaProvider>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#D9DCE3',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1F2430',
  },
  close: { fontSize: 15, color: '#7B5EA7' },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D9DCE3',
  },
  rowTitle: { fontSize: 15, color: '#1F2430' },
  status: { padding: 16, fontSize: 14, color: '#5B6170', textAlign: 'center' },
});
