import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { ARTIST_TYPE_OPTIONS, DEFAULT_FILTERS, RADIUS_OPTIONS_KM } from '../constants';
import type { MapFilters } from '../types';

interface Props {
  visible: boolean;
  filters: MapFilters;
  onClose: () => void;
  onApply: (filters: MapFilters) => void;
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      style={[styles.chip, active && styles.chipActive]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function FiltersModal({ visible, filters, onClose, onApply }: Props) {
  // Borrador: los cambios solo se aplican al pulsar "Aplicar filtros".
  const [draft, setDraft] = useState<MapFilters>(filters);

  useEffect(() => {
    if (visible) setDraft(filters);
  }, [visible, filters]);

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar filtros" />
      <View style={styles.sheet}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Filtros</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Cerrar">
            <Text style={styles.close}>✕</Text>
          </Pressable>
        </View>

        <Text style={styles.section}>Tipo de artista</Text>
        <View style={styles.chips}>
          {ARTIST_TYPE_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              active={draft.artistType === option.value}
              onPress={() => setDraft({ ...draft, artistType: option.value })}
            />
          ))}
        </View>

        <Text style={styles.section}>Distancia</Text>
        <View style={styles.chips}>
          {RADIUS_OPTIONS_KM.map((km) => (
            <Chip
              key={km}
              label={`${km} km`}
              active={draft.radiusKm === km}
              onPress={() => setDraft({ ...draft, radiusKm: km })}
            />
          ))}
        </View>

        <View style={styles.actions}>
          <Pressable
            style={styles.apply}
            onPress={() => {
              onApply(draft);
              onClose();
            }}
            accessibilityRole="button"
          >
            <Text style={styles.applyText}>Aplicar filtros</Text>
          </Pressable>
          <Pressable onPress={() => setDraft(DEFAULT_FILTERS)} accessibilityRole="button">
            <Text style={styles.clear}>Limpiar</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 36,
    gap: 12,
  },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '700', color: '#1F2430' },
  close: { fontSize: 20, color: '#5B6170' },
  section: { fontSize: 14, fontWeight: '600', color: '#1F2430', marginTop: 8 },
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
  actions: { flexDirection: 'row', alignItems: 'center', gap: 20, marginTop: 20 },
  apply: {
    flex: 1,
    backgroundColor: '#2F2F3A',
    borderRadius: 24,
    paddingVertical: 14,
    alignItems: 'center',
  },
  applyText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  clear: { fontSize: 15, color: '#5B6170' },
});
