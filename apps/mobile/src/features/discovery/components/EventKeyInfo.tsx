import { StyleSheet, Text, View } from 'react-native';

import { CalendarIcon, MapPinIcon, StarSmallIcon } from '@/components/icons/UiIcons';
import { genreLabel } from '@/constants/music-genres';
import { postCardFrame } from '@/features/posts/components/card-style';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { formatEventLongDay, formatPlaceLines, formatPrice, formatTimeRange } from '../event-format';

// Datos clave de un evento, compartidos por su página y por la ficha del mapa.

interface TagsProps {
  price: number | string | null;
  genres: string[] | null;
  /** Solo en la ficha del mapa: media y número de reseñas */
  rating?: { average: number; count: number } | null;
}

// Pastillas bajo el título: precio (blanca), géneros (con borde) y, si se pasa, la valoración.
export function EventTags({ price, genres, rating }: TagsProps) {
  const priceText = formatPrice(price);
  const genreList = genres ?? [];
  if (!priceText && genreList.length === 0 && !rating) return null;

  return (
    <View style={styles.tags}>
      {priceText ? (
        <View style={[styles.tag, styles.filled]}>
          <Text style={typography.bodyMedium}>{priceText}</Text>
        </View>
      ) : null}
      {/* Género (UT 976): no está en el diseño, se añade para no perder el dato */}
      {genreList.map((genre) => (
        <View key={genre} style={[styles.tag, styles.outlined]}>
          <Text style={typography.body}>{genreLabel(genre)}</Text>
        </View>
      ))}
      {rating ? (
        <View
          style={[styles.tag, styles.filled, styles.ratingTag]}
          accessibilityLabel={`Valoración media ${rating.average.toFixed(1)} de 5, ${rating.count} reseñas`}
        >
          <StarSmallIcon />
          <Text style={typography.body}>
            {rating.average.toFixed(1)} · {rating.count} {rating.count === 1 ? 'reseña' : 'reseñas'}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

interface WhenWhereProps {
  startsAt: string;
  endsAt: string | null;
  venueName: string | null;
  address: string | null;
  city: string | null;
}

// Tarjeta blanca con la fecha y hora (calendario) y el lugar (pin), sin repetir el nombre del sitio.
export function EventWhenWhere({ startsAt, endsAt, venueName, address, city }: WhenWhereProps) {
  const day = formatEventLongDay(startsAt);
  const time = formatTimeRange(startsAt, endsAt);
  const place = formatPlaceLines(venueName, address, city);

  return (
    <View style={[postCardFrame, styles.card]}>
      <View style={styles.row} accessible accessibilityLabel={`${day}, ${time}`}>
        <CalendarIcon />
        <View style={styles.flex}>
          <Text style={typography.bodyMedium}>{day}</Text>
          <Text style={typography.body}>{time}</Text>
        </View>
      </View>
      <View style={styles.divider} />
      <View style={styles.row} accessible accessibilityLabel={[place.title, place.subtitle].filter(Boolean).join(', ')}>
        <MapPinIcon />
        <View style={styles.flex}>
          <Text style={typography.bodyMedium}>{place.title}</Text>
          {place.subtitle ? <Text style={typography.body}>{place.subtitle}</Text> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    height: 32,
    paddingHorizontal: 12,
    borderRadius: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: { backgroundColor: colors.card },
  outlined: { borderWidth: 1, borderColor: colors.ink },
  ratingTag: { flexDirection: 'row', gap: 4 },
  card: { paddingHorizontal: 16, paddingVertical: 14 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  flex: { flex: 1 },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(12, 12, 13, 0.2)' },
});
