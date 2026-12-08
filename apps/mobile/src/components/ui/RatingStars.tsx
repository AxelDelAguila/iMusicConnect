import { StyleSheet, View } from 'react-native';

import { RatingStar } from '@/components/icons/UiIcons';

export const MAX_RATING = 5;

interface Props {
  // Nota de 0 a 5; una media (4,4) se redondea a estrellas enteras
  rating: number;
  size?: number;
}

// Valoración de solo lectura: siempre cinco estrellas, las marcadas en dorado.
export function RatingStars({ rating, size = 16 }: Props) {
  const filled = Math.round(Math.min(MAX_RATING, Math.max(0, rating)));
  return (
    <View
      style={[styles.row, { gap: Math.max(2, size / 4) }]}
      accessible
      accessibilityLabel={`${Number.isInteger(rating) ? rating : rating.toFixed(1)} de ${MAX_RATING} estrellas`}
    >
      {Array.from({ length: MAX_RATING }, (_, i) => (
        <RatingStar key={i} filled={i < filled} size={size} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
