import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { SegmentedControl } from '@/components/ui/SegmentedControl';
import type { ArtistEvent } from '@/features/discovery/artist-api';
import { ConcertCard } from '@/features/discovery/components/ConcertCard';
import { typography } from '@/theme/typography';

type Tab = 'upcoming' | 'past';

interface Props {
  upcoming: ArtistEvent[]; // del más cercano al más lejano
  past: ArtistEvent[]; // del más reciente al más antiguo
}

// «conciertos» del diseño: selector Próximos / Pasados y carrusel de tarjetas.
export function ArtistConcerts({ upcoming, past }: Props) {
  const [tab, setTab] = useState<Tab>('upcoming');
  const events = tab === 'upcoming' ? upcoming : past;

  return (
    <View style={styles.container}>
      <SegmentedControl
        options={[
          { key: 'upcoming', label: 'Próximos' },
          { key: 'past', label: 'Pasados' },
        ]}
        value={tab}
        onChange={setTab}
      />
      {events.length === 0 ? (
        // PA Artista sin eventos próximos
        <Text style={typography.bodyLarge}>
          {tab === 'upcoming'
            ? 'Este artista no tiene eventos próximos. Síguelo y te avisaremos de su próximo concierto.'
            : 'Este artista aún no tiene eventos pasados.'}
        </Text>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.bleed}
          contentContainerStyle={styles.cards}
        >
          {events.map((event) => (
            <ConcertCard
              key={event.id}
              title={event.title}
              startsAt={event.starts_at}
              onPress={() => router.push({ pathname: '/events/[id]', params: { id: event.id } })}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16 },
  // El carrusel llega hasta los bordes de la pantalla
  bleed: { marginHorizontal: -16 },
  cards: { paddingHorizontal: 16, gap: 16 },
});
