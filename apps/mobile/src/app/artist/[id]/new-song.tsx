import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { CreateSongForm } from '@/features/songs/components/CreateSongForm';

export default function NewSongScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [busy, setBusy] = useState(false);

  return (
    <RequireAccess
      allow={(a) =>
        a.artists.some(
          (artist) =>
            artist.id === id &&
            (artist.role === 'owner' || artist.role === 'admin')
        )
      }
    >
        <Stack.Screen options={{ gestureEnabled: false }} />

      <ScreenBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ModalHeader
            title="Publicar canción"
            onClose={() => {
              if (!busy) router.back();
            }}
            closeDisabled={busy}
          />

          <CreateSongForm
            artistId={id}
            onSuccess={() => router.back()}
            onBusyChange={setBusy}
          />
        </SafeAreaView>
      </ScreenBackground>
    </RequireAccess>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, paddingTop: 16, gap: 24 },
});