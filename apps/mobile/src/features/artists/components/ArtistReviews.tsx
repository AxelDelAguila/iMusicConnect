import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RatingStars } from '@/components/ui/RatingStars';
import ReviewSummaryCard from '@/features/ai-summary/components/ReviewSummaryCard';
import { postCardFrame } from '@/features/posts/components/card-style';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { getInitials } from './ArtistProfileHeader';

// Lo mínimo que se pinta de una reseña (sirve para las de artista y las de los eventos de una sala)
export type ReviewItem = {
  id: string;
  userId: string;
  authorName: string;
  rating: number;
  comment: string | null;
  // Sobre qué es la reseña (p. ej. el evento, en el perfil de una sala)
  context?: string | null;
};

type Props = {
  reviews: ReviewItem[];
  emptyText?: string;
  // Si se pasa, debajo se muestra el resumen de IA del artista (reseñas de sus últimos 5 eventos).
  // Las salas reutilizan este componente sin artistId, así que no muestran resumen.
  artistId?: string;
};

// Pestaña de reseñas del perfil («reseña» del diseño): autor, estrellas y comentario.
export function ArtistReviews({ reviews, emptyText = 'Este artista todavía no tiene reseñas.', artistId }: Props) {
  return (
    <View style={styles.container}>
      {reviews.length === 0 ? (
        <Text style={typography.bodyLarge}>{emptyText}</Text>
      ) : (
        <View style={styles.list}>
          {reviews.map((review) => (
            // Misma tarjeta que las publicaciones (blanca con sombra)
            <View key={review.id} style={[postCardFrame, styles.review]}>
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
                {/* Siempre cinco estrellas: las de la nota en dorado */}
                <View style={styles.stars}>
                  <RatingStars rating={review.rating} />
                </View>
              </View>
              {review.context ? <Text style={[typography.body, styles.context]}>{review.context}</Text> : null}
              {review.comment ? <Text style={typography.bodyLarge}>{review.comment}</Text> : null}
            </View>
          ))}
        </View>
      )}

      {/* Resumen de IA: agrupa las reseñas de los últimos 5 eventos del artista */}
      {artistId ? <ReviewSummaryCard targetType="artist" targetId={artistId} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 24 },
  list: { gap: 16 },
  review: { paddingHorizontal: 16, gap: 8 },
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
  context: { opacity: 0.6 },
  stars: { flex: 1, flexDirection: 'row', justifyContent: 'flex-end' },
});
