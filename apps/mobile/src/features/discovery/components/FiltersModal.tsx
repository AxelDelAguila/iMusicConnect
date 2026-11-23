import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MUSIC_GENRES, normalizeGenres } from '@/constants/music-genres';

import { ARTIST_TYPE_OPTIONS, DEFAULT_FILTERS, RADIUS_OPTIONS_KM } from '../constants';
import { formatDay, startOfToday } from '../date-filter';
import type { MapFilters } from '../types';
import { DateField } from './DateField';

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
  // No se pueden elegir días anteriores a hoy (se recalcula al abrir, por si cambia el día).
  const [today, setToday] = useState(startOfToday);

  useEffect(() => {
    if (!visible) return;
    const now = startOfToday();
    setToday(now);
    // Si la app llevaba abierta desde otro día, las fechas ya pasadas se descartan.
    const dateTo = filters.dateTo && filters.dateTo >= now ? filters.dateTo : null;
    const dateFrom = filters.dateFrom && filters.dateFrom < now ? (dateTo ? now : null) : filters.dateFrom;
    setDraft({ ...filters, dateFrom, dateTo });
  }, [visible, filters]);

  // Varios géneros seleccionados: basta con que coincida uno (OR en la RPC).
  function toggleGenre(value: string) {
    setDraft((current) => ({
      ...current,
      genres: current.genres.includes(value)
        ? current.genres.filter((genre) => genre !== value)
        : [...current.genres, value],
    }));
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Cerrar filtros" />
      <View style={styles.sheet}>
        <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheetContent} showsVerticalScrollIndicator={false}>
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

        <Text style={styles.section}>Géneros musicales</Text>
        <View style={styles.chips}>
          {MUSIC_GENRES.map((genre) => (
            <Chip
              key={genre.value}
              label={genre.label}
              active={draft.genres.includes(genre.value)}
              onPress={() => toggleGenre(genre.value)}
            />
          ))}
        </View>

        <Text style={styles.section}>Fecha de los eventos</Text>
        <View style={styles.dates}>
          <DateField
            label="Desde"
            value={draft.dateFrom}
            minimumDate={today}
            placeholder="Cualquier fecha"
            onChange={(dateFrom) =>
              setDraft({
                ...draft,
                dateFrom,
                // Sin inicio no hay rango; y un fin anterior al nuevo inicio ya no vale.
                dateTo: dateFrom && draft.dateTo && draft.dateTo >= dateFrom ? draft.dateTo : null,
              })
            }
          />
          <DateField
            label="Hasta (opcional)"
            value={draft.dateTo}
            minimumDate={draft.dateFrom ?? today}
            placeholder="Mismo día"
            onChange={(dateTo) =>
              setDraft({ ...draft, dateTo, dateFrom: draft.dateFrom ?? (dateTo ? today : null) })
            }
          />
        </View>
        <Text style={styles.hint}>
          {draft.dateFrom
            ? draft.dateTo && draft.dateTo.getTime() !== draft.dateFrom.getTime()
              ? `Eventos del ${formatDay(draft.dateFrom)} al ${formatDay(draft.dateTo)}.`
              : `Eventos del ${formatDay(draft.dateFrom)}.`
            : 'Se muestran todos los eventos próximos.'}
        </Text>

        <View style={styles.actions}>
          <Pressable
            style={styles.apply}
            onPress={() => {
              onApply({ ...draft, genres: normalizeGenres(draft.genres) });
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
        </ScrollView>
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
    maxHeight: '85%',
  },
  sheetScroll: {
    width: '100%',
  },
  sheetContent: {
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
  dates: { flexDirection: 'row', gap: 12 },
  hint: { fontSize: 12, color: '#5B6170' },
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
