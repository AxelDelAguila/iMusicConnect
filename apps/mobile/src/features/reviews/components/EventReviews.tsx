import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import ReviewSummaryCard from '@/features/ai-summary/components/ReviewSummaryCard';
import CreateReviewForm from '@/features/artists/components/CreateReviewForm';
import { colors } from '@/theme/colors';
import { type EventReview, useEventReviews } from '../api/event-reviews';

interface Props {
  eventId: string;
}

// Sección "Reseñas" de un evento: resumen de IA arriba, las reseñas debajo y el botón para dejar una.
export function EventReviews({ eventId }: Props) {
  const { data: reviews, isLoading, isError, refetch } = useEventReviews(eventId);
  const [showForm, setShowForm] = useState(false);

  const count = reviews?.length ?? 0;
  const average = count > 0 ? reviews!.reduce((sum, r) => sum + r.rating, 0) / count : null;

  return (
    <View style={styles.container}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Reseñas</Text>
        {average !== null ? (
          <Text style={styles.average}>
            ★ {average.toFixed(1)} · {count} {count === 1 ? 'reseña' : 'reseñas'}
          </Text>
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

      {showForm ? (
        <CreateReviewForm
          eventId={eventId}
          onCancel={() => setShowForm(false)}
          onSuccess={() => setShowForm(false)}
        />
      ) : (
        <Pressable style={styles.button} onPress={() => setShowForm(true)} accessibilityRole="button">
          <Text style={styles.buttonText}>Dejar reseña</Text>
        </Pressable>
      )}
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
      <Text style={styles.stars} accessibilityLabel={`${review.rating} de 5 estrellas`}>
        {'★'.repeat(review.rating)}
        {'☆'.repeat(5 - review.rating)}
      </Text>
      {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10, marginTop: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  average: { fontSize: 13, fontWeight: '600', color: colors.accent },
  loading: { paddingVertical: 12 },
  error: { fontSize: 13, color: colors.error, textAlign: 'center', paddingVertical: 8 },
  muted: { fontSize: 13, color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    gap: 4,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  author: { fontSize: 14, fontWeight: '700', color: colors.accent },
  date: { fontSize: 12, color: colors.textMuted },
  stars: { fontSize: 15, color: colors.star },
  comment: { fontSize: 14, color: colors.text, lineHeight: 20 },
  button: {
    marginTop: 6,
    borderWidth: 1.5,
    borderColor: colors.accent,
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: colors.accent, fontSize: 15, fontWeight: '600' },
});
