import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { CtaButton } from '@/components/ui/CtaButton';
import { GradientSheet } from '@/components/ui/GradientSheet';
import { PillButton } from '@/components/ui/PillButton';
import { GENRES } from '@/features/genres/genres';
import { typography } from '@/theme/typography';

import { DAY_PRESETS, RADIUS_OPTIONS_KM } from '../constants';
import { activePreset, presetRange, startOfToday } from '../date-filter';
import type { MapFilters } from '../types';
import { DateField } from './DateField';

interface Props {
  visible: boolean;
  filters: MapFilters;
  onClose: () => void;
  onApply: (filters: MapFilters) => void;
}

// Los de la creación de eventos (UT 976) salvo «Otro», que es texto libre
const GENRE_LABELS = GENRES.filter((genre) => genre.value !== 'otro').map((genre) => genre.label);

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={typography.heading3}>{title}</Text>
      {children}
    </View>
  );
}

// «pop-up filtros» del diseño: Distancia, Días (atajos + calendario) y Género musical.
export function FiltersModal({ visible, filters, onClose, onApply }: Props) {
  // Borrador: los cambios solo se aplican al pulsar «Confirmar».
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

  const preset = activePreset(draft);

  function toggleGenre(genre: string) {
    const genres = draft.genres.includes(genre)
      ? draft.genres.filter((g) => g !== genre)
      : [...draft.genres, genre];
    setDraft({ ...draft, genres });
  }

  return (
    <GradientSheet
      visible={visible}
      title="Filtros"
      onClose={onClose}
      footer={
        <CtaButton
          label="Confirmar"
          onPress={() => {
            onApply(draft);
            onClose();
          }}
        />
      }
    >
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Section title="Distancia">
          <View style={styles.chips}>
            {RADIUS_OPTIONS_KM.map((km) => (
              <PillButton
                key={km}
                label={`${km}km`}
                selected={draft.radiusKm === km}
                onPress={() => setDraft({ ...draft, radiusKm: km })}
              />
            ))}
          </View>
        </Section>

        <Section title="Días">
          <View style={styles.chips}>
            {DAY_PRESETS.map((option) => {
              const selected = preset?.label === option.label;
              return (
                <PillButton
                  key={option.label}
                  label={option.label}
                  selected={selected}
                  // Tocar el atajo marcado lo quita (todas las fechas)
                  onPress={() =>
                    setDraft({
                      ...draft,
                      ...(selected ? { dateFrom: null, dateTo: null } : presetRange(option, today)),
                    })
                  }
                />
              );
            })}
          </View>
          {/* Fechas a mano (no está en el diseño; se mantiene a petición) */}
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
        </Section>

        <Section title="Género musical">
          <View style={styles.chips}>
            {GENRE_LABELS.map((genre) => (
              <PillButton
                key={genre}
                label={genre}
                selected={draft.genres.includes(genre)}
                onPress={() => toggleGenre(genre)}
              />
            ))}
          </View>
        </Section>
      </ScrollView>
    </GradientSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: 24 },
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dates: { flexDirection: 'row', gap: 12, marginTop: 8 },
});
