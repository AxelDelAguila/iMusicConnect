import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { genreLabel, type MusicGenre } from '@/constants/music-genres';
import { useSession } from '@/features/auth/api/use-session';
import {
  flushPendingOnboarding,
  invalidateAfterOnboarding,
  storePendingOnboarding,
} from '@/features/onboarding/api/save-onboarding';
import { useOnboarding, type UserType } from '@/features/onboarding/OnboardingContext';
import { Chip } from '@/features/onboarding/components/Chip';
import { CityPicker } from '@/features/onboarding/components/CityPicker';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { PillButton } from '@/features/onboarding/components/PillButton';
import type { Place } from '@/hooks/usePlaceSearch';
import { onboardingFonts, onboardingText } from '@/theme/onboarding';

const MAX_GENRES = 3;

// Valores del catálogo de la base de datos (constants/music-genres.ts): se guardan tal cual en
// users.favorite_genres y, si es artista, en artist_profiles.genres. Fusión, Orquestal y
// Alternativo no existen en el catálogo y se han cambiado por Funk, Flamenco y Metal.
const GENRES: MusicGenre[] = [
  'jazz', 'soul', 'pop',
  'funk', 'indie', 'hip-hop',
  'rock', 'electronica', 'folk',
  'clasica', 'flamenco', 'metal',
];

const USER_TYPES: { value: UserType; label: string }[] = [
  { value: 'listener', label: 'Oyente' },
  { value: 'artist', label: 'Artista' },
];

// Onboarding: solo se muestra justo después de crear una cuenta (nunca al iniciar sesión).
export default function OnboardingPreferencesScreen() {
  const { session } = useSession();
  const { signUpEmail, finishOnboarding } = useOnboarding();
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [city, setCity] = useState<Place | null>(null);
  const [genres, setGenres] = useState<string[]>([]);
  const [userType, setUserType] = useState<UserType>('listener');

  // Máximo 3 géneros: al llegar al límite solo se pueden quitar los ya elegidos
  const toggleGenre = (genre: string) =>
    setGenres((current) => {
      if (current.includes(genre)) return current.filter((g) => g !== genre);
      return current.length < MAX_GENRES ? [...current, genre] : current;
    });

  const onContinue = async () => {
    const preferences = { city, genres, userType };
    const email = signUpEmail ?? session?.user.email;
    setSaving(true);
    try {
      // Primero se guardan en el dispositivo: si aún no hay sesión (falta confirmar el correo) o el
      // envío falla, se mandan en cuanto haya sesión (hooks/use-flush-pending-onboarding.ts)
      if (email) await storePendingOnboarding(email, preferences);
      if (session && email) {
        // Guarda en la cuenta y, si es artista, crea su perfil de artista
        await flushPendingOnboarding(email);
        await invalidateAfterOnboarding(queryClient);
      }
    } catch {
      showToast('No hemos podido guardar tus preferencias. Lo intentaremos de nuevo más tarde.');
    } finally {
      setSaving(false);
    }
    // Con "Confirm email" aún no hay sesión: se pasa a introducir el código que llega por correo
    finishOnboarding(preferences, !session);
  };

  return (
    <OnboardingScreen>
      <View style={styles.header}>
        <Text style={onboardingText.title}>Bienvenido a iMusicConnect</Text>
        <Text style={styles.subtitle}>Cuéntanos algo sobre ti</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.question}>¿Desde dónde nos escuchas?</Text>
        <CityPicker value={city} onChange={setCity} />
      </View>

      <View style={styles.section}>
        <Text style={styles.question}>Elige {MAX_GENRES} géneros que te gustan</Text>
        <View style={styles.genres}>
          {GENRES.map((genre) => (
            <View key={genre} style={styles.genreCell}>
              <Chip
                label={genreLabel(genre)}
                selected={genres.includes(genre)}
                disabled={!genres.includes(genre) && genres.length >= MAX_GENRES}
                onPress={() => toggleGenre(genre)}
              />
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.question}>¿Qué tipo de usuario eres?</Text>
        <View style={styles.userTypes}>
          {USER_TYPES.map(({ value, label }) => (
            <View key={value} style={styles.userTypeCell}>
              <Chip label={label} selected={userType === value} onPress={() => setUserType(value)} />
            </View>
          ))}
        </View>
      </View>

      <PillButton label={saving ? 'Guardando…' : 'Continuar'} disabled={saving} onPress={() => void onContinue()} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 8 },
  subtitle: { ...onboardingText.body, fontFamily: onboardingFonts.regular, fontSize: 20, lineHeight: 24, letterSpacing: -0.8, textAlign: 'center' },
  section: { gap: 16 },
  question: { ...onboardingText.body, fontFamily: onboardingFonts.medium, fontSize: 20, lineHeight: 24, letterSpacing: -0.8 },
  // 3 columnas con 16px entre chips (361 = 3 x 109,67 + 2 x 16)
  genres: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 16, rowGap: 16 },
  genreCell: { flexBasis: '30%', flexGrow: 1 },
  // 2 columnas con 8px entre chips
  userTypes: { flexDirection: 'row', gap: 8 },
  userTypeCell: { flex: 1 },
});
