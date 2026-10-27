import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import type { ArtistEvent } from '../types';
import { EventCard } from './EventCard';

type Tab = 'upcoming' | 'past';

interface ArtistEventsTabsProps {
  events: ArtistEvent[];
  onPressEvent?: (event: ArtistEvent) => void;
  isFollowing?: boolean;
  onFollow?: () => void;
}

function toTime(event: ArtistEvent): number {
  return new Date(event.startsAt).getTime();
}

export function ArtistEventsTabs({
  events,
  onPressEvent,
  isFollowing = false,
  onFollow,
}: ArtistEventsTabsProps) {
  // Pestaña seleccionada; al cambiarla, React vuelve a dibujar el componente
  const [activeTab, setActiveTab] = useState<Tab>('upcoming');

  const now = Date.now();
  // Próximos: del más cercano al más lejano. Pasados: del más reciente al más antiguo.
  const upcoming = events.filter((e) => toTime(e) >= now).sort((a, b) => toTime(a) - toTime(b));
  const past = events.filter((e) => toTime(e) < now).sort((a, b) => toTime(b) - toTime(a));
  const visibleEvents = activeTab === 'upcoming' ? upcoming : past;

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TabButton
          label="Próximos"
          active={activeTab === 'upcoming'}
          onPress={() => setActiveTab('upcoming')}
        />
        <TabButton label="Pasados" active={activeTab === 'past'} onPress={() => setActiveTab('past')} />
      </View>

      {visibleEvents.length === 0 ? (
        activeTab === 'upcoming' ? (
          // PA Artista sin eventos próximos
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Este artista no tiene eventos próximos</Text>
            <Text style={styles.emptyText}>Te avisaremos cuando anuncie su próximo concierto.</Text>
                        {/* Si ya lo sigue, el botón sobra */}
            {!isFollowing ? (
              <Pressable style={styles.followButton} onPress={onFollow}>
                <Text style={styles.followButtonText}>Seguir al artista</Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Este artista aún no tiene eventos pasados.</Text>
          </View>
        )
      ) : (
        visibleEvents.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            showReview={activeTab === 'past'}
            onPress={() => onPressEvent?.(event)}
          />
        ))
      )}
    </View>
  );
}

interface TabButtonProps {
  label: string;
  active: boolean;
  onPress: () => void;
}

function TabButton({ label, active, onPress }: TabButtonProps) {
  return (
    <Pressable style={[styles.tab, active && styles.tabActive]} onPress={onPress}>
      <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 10,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.chip,
    borderRadius: 10,
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: colors.surface,
  },
  tabText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  tabTextActive: {
    fontWeight: '700',
    color: colors.text,
  },
  empty: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'center',
  },
  followButton: {
    marginTop: 8,
    alignSelf: 'stretch',
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  followButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.accent,
  },
});