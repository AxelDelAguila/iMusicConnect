import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RatingStarIcon } from '@/components/icons/FormIcons';
import { CtaButton } from '@/components/ui/CtaButton';
import { PillButton } from '@/components/ui/PillButton';
import { useCreateReview } from '@/features/artists/hooks/useCreateReview';
import type { EventArtist } from '@/features/discovery/event-api';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

import { MAX_COMMENT_LENGTH, validateReview } from '../reviewValidation';

interface Props {
  eventId: string;
  artists: EventArtist[];
  // Artista marcado al abrir: el organizador del evento
  defaultArtistId: string | null;
  onSuccess: () => void;
}

const STARS = [1, 2, 3, 4, 5];
const PLACEHOLDER = 'rgba(12, 12, 13, 0.6)';

// Formulario «CREAR RESEÑA» del diseño: puntuación, artista que viste y mensaje.
// La reseña va a un solo artista (reviews.artist_profile_id).
export function CreateReviewForm({ eventId, artists, defaultArtistId, onSuccess }: Props) {
  const insets = useSafeAreaInsets();
  const createReview = useCreateReview();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [artistId, setArtistId] = useState<string | null>(defaultArtistId ?? artists[0]?.id ?? null);
  const [error, setError] = useState<string | null>(null);
  const saving = createReview.isPending;

  async function submit() {
    const invalid = validateReview(rating, comment);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    try {
      await createReview.mutateAsync({ eventId, rating, comment, artistId: artistId ?? undefined });
      onSuccess();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se ha podido publicar la reseña.');
    }
  }

  return (
    <ScrollView
      contentContainerStyle={[styles.container, { paddingBottom: insets.bottom + 24 }]}
      keyboardShouldPersistTaps="handled"
    >
      <Section label="¿Cuánto te gustó el evento?">
        <View style={styles.stars}>
          {STARS.map((star) => (
            <Pressable
              key={star}
              onPress={() => setRating(star)}
              disabled={saving}
              accessibilityRole="button"
              accessibilityLabel={`${star} ${star === 1 ? 'estrella' : 'estrellas'}`}
              accessibilityState={{ selected: star <= rating }}
              hitSlop={4}
            >
              <RatingStarIcon selected={star <= rating} />
            </Pressable>
          ))}
        </View>
      </Section>
      <Divider />

      {artists.length > 0 ? (
        <>
          <Section label="¿Qué artista viste?">
            <View style={styles.chips}>
              {artists.map((artist) => (
                <PillButton
                  key={artist.id}
                  label={artist.name}
                  selected={artist.id === artistId}
                  onPress={() => !saving && setArtistId(artist.id)}
                />
              ))}
            </View>
          </Section>
          <Divider />
        </>
      ) : null}

      <Section label="Mensaje">
        <TextInput
          style={[typography.bodyLarge, styles.message]}
          placeholder="Cuéntanos sobre tu experiencia"
          placeholderTextColor={PLACEHOLDER}
          multiline
          maxLength={MAX_COMMENT_LENGTH}
          editable={!saving}
          value={comment}
          onChangeText={setComment}
        />
      </Section>
      <Divider />

      {error ? <Text style={[typography.body, styles.error]}>{error}</Text> : null}
      <CtaButton label="Subir reseña" variant="light" loading={saving} onPress={() => void submit()} />
    </ScrollView>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={typography.bodyLarge}>{label}</Text>
      {children}
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, gap: 24 },
  section: { gap: 16 },
  stars: { flexDirection: 'row', gap: 20 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  message: { minHeight: 56, paddingVertical: 0, textAlignVertical: 'top' },
  divider: { height: 1, backgroundColor: 'rgba(255, 255, 255, 0.6)' },
  error: { color: colors.danger },
});
