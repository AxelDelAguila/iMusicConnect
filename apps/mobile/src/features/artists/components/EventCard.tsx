import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';
import type { ArtistEvent } from '../types';
import { RatingStars } from './RatingStars';

interface EventCardProps {
  event: ArtistEvent;
  showReview?: boolean; // true en la pestaña "Pasados"
  onPress?: () => void;
}

const MONTHS = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];

function twoDigits(n: number): string {
  return String(n).padStart(2, '0');
}

export function EventCard({ event, showReview = false, onPress }: EventCardProps) {
  const date = new Date(event.startsAt);
  const time = `${twoDigits(date.getHours())}:${twoDigits(date.getMinutes())}`;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.dateBox}>
        <Text style={styles.day}>{twoDigits(date.getDate())}</Text>
        <Text style={styles.month}>{MONTHS[date.getMonth()]}</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.title}>{event.title}</Text>
        <Text style={styles.subtitle}>
          {event.address} · {time}
        </Text>
        {showReview && event.rating != null ? <RatingStars rating={event.rating} size={12} /> : null}
        {showReview && event.review ? <Text style={styles.review}>“{event.review}”</Text> : null}
      </View>

      {/* Al pulsar un próximo evento se navegará a su detalle (PA Ver próximos eventos) */}
      {!showReview ? <Text style={styles.chevron}>›</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
  },
  dateBox: {
    width: 44,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: colors.chip,
    alignItems: 'center',
  },
  day: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.accent,
  },
  month: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.accent,
  },
  details: {
    flex: 1,
    gap: 3,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textMuted,
  },
  review: {
    fontSize: 12,
    fontStyle: 'italic',
    color: colors.text,
  },
  chevron: {
    fontSize: 22,
    color: colors.textMuted,
  },
});