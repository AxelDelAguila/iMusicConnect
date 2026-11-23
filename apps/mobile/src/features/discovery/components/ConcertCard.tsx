import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formatDayMonth, formatTime } from '../event-format';

interface Props {
  title: string;
  startsAt: string;
  onPress: () => void;
}

// «tarjeta concierto» del diseño: título arriba; día y hora abajo.
export function ConcertCard({ title, startsAt, onPress }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button" accessibilityLabel={title}>
      <Text style={typography.bodyMedium} numberOfLines={2}>
        {title}
      </Text>
      <View style={styles.when}>
        <Text style={typography.body}>{formatDayMonth(startsAt)}</Text>
        <Text style={typography.body}>{formatTime(startsAt)}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 164,
    height: 104,
    borderRadius: 20,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  when: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
