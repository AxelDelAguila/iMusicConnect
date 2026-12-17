import { useState } from 'react';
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

// Reseñas que se ven antes de «Ver las N reseñas»
const COLLAPSED_COUNT = 3;

// Sección "Reseñas" de un evento: «Poner reseña» junto al título, la media, el resumen de IA
// y las reseñas, cada una en su tarjeta (las 3 primeras; el resto al pulsar «Ver las N reseñas»).
export function EventReviews({ eventId }: Props) {
  const { data: reviews, isLoading, isError, refetch } = useEventReviews(eventId);
  const [expanded, setExpanded] = useState(false);

  // «Poner reseña» abre la pantalla «Nueva reseña»
  function openReviewForm() {
    router.push({ pathname: '/events/[id]/review', params: { id: eventId } });
  }

  const count = reviews?.length ?? 0;
  const average = count > 0 ? reviews!.reduce((sum, r) => sum + r.rating, 0) / count : null;
  const visible = expanded ? reviews ?? [] : (reviews ?? []).slice(0, COLLAPSED_COUNT);
  const hidden = count - visible.length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Reseñas</Text>
          <CtaButton label="Poner reseña" compact onPress={openReviewForm} />
        </View>
        {average !== null ? (
          <View style={styles.averageRow}>
            <RatingStars rating={average} />
            <Text style={typography.body}>
              {average.toFixed(1)} · {count} {count === 1 ? 'reseña' : 'reseñas'}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Resumen con IA, encima de la lista: explica por qué no está disponible si no hay opiniones */}
      <ReviewSummaryCard targetType="event" targetId={eventId} />

      {isLoading ? <ActivityIndicator color={colors.accent} style={styles.loading} /> : null}
      {isError ? (
        <Pressable onPress={() => void refetch()} accessibilityRole="button">
          <Text style={styles.error}>No se pudieron cargar las reseñas. Toca para reintentar.</Text>
        </Pressable>
      ) : null}
      {reviews && count === 0 ? (
        <Text style={typography.bodyLarge}>Este evento todavía no tiene reseñas. ¡Sé el primero!</Text>
      ) : null}

      {visible.map((review) => <ReviewItem key={review.id} review={review} />)}
      {hidden > 0 || expanded ? (
        <Pressable
          onPress={() => setExpanded(!expanded)}
          accessibilityRole="button"
          hitSlop={6}
          style={styles.toggle}
        >
          <Text style={styles.toggleText}>{expanded ? 'Ver menos' : `Ver las ${count} reseñas`}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

// Cada reseña en su tarjeta blanca: autor (enlace a su perfil), fecha, estrellas y comentario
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

const styles = StyleSheet.create({
  container: { gap: 16 },
  header: { gap: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: typography.sectionTitleLarge,
  averageRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  loading: { paddingVertical: 12 },
  error: { ...typography.bodyLarge, textAlign: 'center', paddingVertical: 8 },
  // Misma tarjeta que las publicaciones (blanca con sombra)
  card: { ...postCardFrame, paddingHorizontal: 16, gap: 8 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  author: { ...typography.bodyMedium, textDecorationLine: 'underline' },
  date: typography.body,
  comment: typography.bodyLarge,
  toggle: { alignItems: 'center', paddingVertical: 4 },
  toggleText: { ...typography.bodyMedium, textDecorationLine: 'underline' },
});
