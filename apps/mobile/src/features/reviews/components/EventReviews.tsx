import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import ReviewSummaryCard from '@/features/ai-summary/components/ReviewSummaryCard';
import { CtaButton } from '@/components/ui/CtaButton';
import { RatingStars } from '@/components/ui/RatingStars';
import { postCardFrame } from '@/features/posts/components/card-style';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';
import { type EventReview, useEventReviews } from '../api/event-reviews';

interface Props {
  eventId: string;
}

// Sección "Reseñas" de un evento: resumen de IA arriba, las reseñas debajo y el botón para dejar una.
export function EventReviews({ eventId }: Props) {
  const { data: reviews, isLoading, isError, refetch } = useEventReviews(eventId);
  // «Poner reseña» abre la pantalla «Nueva reseña»
  function openReviewForm() {
    router.push({ pathname: '/events/[id]/review', params: { id: eventId } });
  }

  const count = reviews?.length ?? 0;
  const average = count > 0 ? reviews!.reduce((sum, r) => sum + r.rating, 0) / count : null;

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Reseñas</Text>
        {average !== null ? (
          <View style={styles.averageRow}>
            <RatingStars rating={average} />
            <Text style={styles.average}>
              {average.toFixed(1)} · {count} {count === 1 ? 'reseña' : 'reseñas'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Generar el resumen de IA, encima de la lista (se oculta solo si no hay reseñas o no hay sesión) */}
      <ReviewSummaryCard targetType="event" targetId={eventId} />

      {isLoading ? <ActivityIndicator color={colors.accent} style={styles.loading} /> : null}
      {isError ? (
        <Pressable onPress={() => void refetch()} accessibilityRole="button">
          <Text style={styles.error}>No se pudieron cargar las reseñas. Toca para reintentar.</Text>
        </Pressable>
      ) : null}
      {reviews && count === 0 ? (
        <Text style={styles.muted}>Este evento todavía no tiene reseñas. ¡Sé el primero!</Text>
      ) : null}
      {reviews?.map((review) => <ReviewItem key={review.id} review={review} />)}

      <CtaButton label="Poner reseña" variant="light" onPress={openReviewForm} />
    </View>
  );
}

function ReviewItem({ review }: { review: EventReview }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Pressable
          onPress={() => router.push({ pathname: '/users/[id]', params: { id: review.userId } })}
          accessibilityRole="button"
          accessibilityLabel={`Ver perfil de ${review.authorName}`}
          hitSlop={6}
        >
          <Text style={styles.author}>{review.authorName}</Text>
        </Pressable>
        <Text style={styles.date}>{new Date(review.createdAt).toLocaleDateString('es-ES')}</Text>
      </View>
      <RatingStars rating={review.rating} size={18} />
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
    </View>
  );
}

// Estilo del diseño final: textos Rethink Sans y tarjetas blancas como las de concierto
const styles = StyleSheet.create({
  container: { gap: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: typography.sectionTitleLarge,
  averageRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  average: typography.bodyLarge,
  loading: { paddingVertical: 12 },
  error: { ...typography.bodyLarge, textAlign: 'center', paddingVertical: 8 },
  muted: typography.bodyLarge,
  // Misma tarjeta que las publicaciones (blanca con sombra)
  card: { ...postCardFrame, paddingHorizontal: 16, gap: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  author: { ...typography.bodyMedium, textDecorationLine: 'underline' },
  date: typography.body,
  comment: typography.bodyLarge,
});
