import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StarOutlineIcon } from '@/components/icons/UiIcons';
import type { ArtistReview } from '@/features/discovery/artist-api';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { getInitials } from './ArtistProfileHeader';

type Props = {
  reviews: ArtistReview[];
};

// Pestaña de reseñas del perfil («reseña» del diseño): autor, estrellas y comentario.
// El resumen de IA del diseño no se muestra: el servicio solo resume eventos, álbumes y pistas.
export function ArtistReviews({ reviews }: Props) {
  if (reviews.length === 0) {
    return <Text style={typography.bodyLarge}>Este artista todavía no tiene reseñas.</Text>;
  }

  return (
    <View style={styles.list}>
      {reviews.map((review, index) => (
        <View key={review.id} style={styles.item}>
          {index > 0 ? <View style={styles.divider} /> : null}
          <View style={styles.review}>
            <View style={styles.header}>
              <Pressable
                style={styles.author}
                onPress={() => router.push({ pathname: '/users/[id]', params: { id: review.userId } })}
                accessibilityRole="link"
                accessibilityLabel={`Ver perfil de ${review.authorName}`}
              >
                <View style={styles.avatar}>
                  <Text style={styles.initials}>{getInitials(review.authorName)}</Text>
                </View>
                <Text style={typography.bodyMedium}>{review.authorName}</Text>
              </Pressable>
              {/* Una estrella de contorno por punto, como en el diseño */}
              <View style={styles.stars} accessibilityLabel={`${review.rating} de 5 estrellas`}>
                {Array.from({ length: review.rating }, (_, i) => (
                  <StarOutlineIcon key={i} />
                ))}
              </View>
            </View>
            {review.comment ? <Text style={typography.bodyLarge}>{review.comment}</Text> : null}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 16 },
  item: { gap: 16 },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
  review: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  author: { flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brand02,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { ...typography.body, color: colors.white },
  stars: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end', gap: 4 },
});
