import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { CtaButton } from '@/components/ui/CtaButton';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { useArtistPage } from '@/features/artists/hooks/useArtistPage';
import { useSession } from '@/features/auth/api/use-session';
import { useUserRole } from '@/features/auth/hooks/use-user-role';
import { BookingRequestForm } from '@/features/booking/components/BookingRequestForm';
import { colors } from '@/theme/colors';
import { typography } from '@/theme/typography';

// «Contratar a <artista>»: formulario de solicitud de contratación.
// Se llega desde el botón de la ficha pública; si el artista ha desactivado
// las contrataciones (o es el propio), no hay formulario que mostrar.
export default function BookArtistScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { detail, status } = useArtistPage(id);
  const { session } = useSession();
  const access = useUserRole();
  const [busy, setBusy] = useState(false);

  const isOwnManagedArtist = access.artists.some(
    (artist) => artist.id === id && (artist.role === 'owner' || artist.role === 'admin'),
  );
  const unavailable =
    status !== 'loading' &&
    (status !== 'ready' || !detail || !detail.profile.is_available_for_booking || isOwnManagedArtist);

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.flex} edges={['top']}>
        <ModalHeader
          title={detail ? `Contratar a ${detail.profile.name}` : 'Contratar artista'}
          onClose={() => {
            if (!busy) router.back();
          }}
          closeDisabled={busy}
        />

        {status === 'loading' ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.ink} />
          </View>
        ) : unavailable || !detail ? (
          <View style={styles.center}>
            <Text style={[typography.bodyLarge, styles.message]}>
              Este artista no está disponible para contratación.
            </Text>
            <CtaButton label="Volver" variant="light" compact onPress={() => router.back()} />
          </View>
        ) : (
          <BookingRequestForm
            artistId={detail.profile.id}
            artistName={detail.profile.name}
            initialEmail={session?.user.email}
            onSuccess={() => router.back()}
            onBusyChange={setBusy}
          />
        )}
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, paddingTop: 16, gap: 24 },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 16,
  },
  message: { textAlign: 'center' },
});
