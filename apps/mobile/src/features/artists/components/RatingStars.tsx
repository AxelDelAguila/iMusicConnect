import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../../../theme/colors';

interface RatingStarsProps {
  rating: number;
  size?: number;
}

export function formatRating(rating: number): string {
  return rating.toFixed(1).replace('.', ',');
}

// Cinco estrellas coloreadas según la valoración, seguidas del número (p. ej. ★★★★★ 4,8)
export function RatingStars({ rating, size = 14 }: RatingStarsProps) {
  return (
    <View style={styles.row}>
      <Text style={[styles.stars, { fontSize: size }]}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Text key={n} style={{ color: n <= Math.round(rating) ? colors.star : colors.starEmpty }}>
            ★
          </Text>
        ))}
      </Text>
      <Text style={[styles.value, { fontSize: size - 1 }]}>{formatRating(rating)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stars: {
    letterSpacing: 1,
  },
  value: {
    fontWeight: '700',
    color: colors.text,
  },
});