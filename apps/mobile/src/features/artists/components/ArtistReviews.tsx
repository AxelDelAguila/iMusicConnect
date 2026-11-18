import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import type { ArtistReview } from '@/features/discovery/artist-api';
import { colors } from '@/theme/colors';

type Props = {
  reviews: ArtistReview[];
};

export function ArtistReviews({ reviews }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reseñas</Text>

      {reviews.length === 0 ? (
        <Text style={styles.muted}>
          Este artista todavía no tiene reseñas.
        </Text>
      ) : (
        reviews.map((review) => (
          <View key={review.id} style={styles.card}>
            <Pressable
              onPress={() =>
                router.push({
                pathname: '/users/[id]',
                params: { id: review.userId },
                })
            }
            >
              <Text style={styles.author}>{review.authorName}</Text>
            </Pressable>

            <Text style={styles.rating}>
              {'★'.repeat(review.rating)}
              {'☆'.repeat(5 - review.rating)}
            </Text>

            {review.comment && (
              <Text style={styles.comment}>{review.comment}</Text>
            )}

            <Text style={styles.muted}>
              {new Date(review.created_at).toLocaleDateString('es-ES')}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  card: {
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    gap: 8,
  },
  author: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.accent,
  },
  rating: {
    fontSize: 18,
    color: colors.accent,
  },
  comment: {
    color: colors.text,
  },
  muted: {
    color: colors.textMuted,
  },
});