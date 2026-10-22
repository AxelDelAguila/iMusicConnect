import { useState } from 'react';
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
import { RADIUS_OPTIONS_KM } from '../mock-data';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelectPlace: (place: Place) => void;
  onUseMyLocation: () => void;
  radiusKm: number;
  onChangeRadius: (km: number) => void;
}

export function PlaceSearchModal({
  visible,
  onClose,
  onSelectPlace,
  onUseMyLocation,
  radiusKm,
  onChangeRadius,
}: Props) {
  const [query, setQuery] = useState('');
  const { results, state, search, clear } = usePlaceSearch();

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
            onSubmitEditing={() => void search(query)}
          />
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Cerrar">
            <Text style={styles.close}>Cancelar</Text>
          </Pressable>
        </View>

        <View style={styles.radiusSection}>
          <Text style={styles.radiusTitle}>Distancia</Text>
          <View style={styles.chips}>
            {RADIUS_OPTIONS_KM.map((km) => {
              const active = km === radiusKm;
              return (
                <Pressable
                  key={km}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => onChangeRadius(km)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{km} km</Text>
                </Pressable>
              );
            })}
          </View>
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
  radiusSection: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  radiusTitle: { fontSize: 13, fontWeight: '600', color: '#5B6170' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#D9DCE3',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: '#2F2F3A', borderColor: '#2F2F3A' },
  chipText: { fontSize: 14, color: '#1F2430' },
  chipTextActive: { color: '#fff' },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#D9DCE3',
  },
  rowTitle: { fontSize: 15, color: '#1F2430' },
  status: { padding: 16, fontSize: 14, color: '#5B6170', textAlign: 'center' },
});
