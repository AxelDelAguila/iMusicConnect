import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { CreatePostForm } from '@/features/posts/components/create-post-form';

// «CREAR PUBLICACIÓN» del diseño
export default function NewPostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    // Tiene que ser miembro del artista de la URL (mismo criterio que posts_insert)
    <RequireAccess allow={(a) => a.artists.some((artist) => artist.id === id)}>
      <ScreenBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ModalHeader title="Nueva publicación" onClose={() => router.back()} />
          <CreatePostForm author={{ type: 'artist', id }} onSuccess={() => router.back()} />
        </SafeAreaView>
      </ScreenBackground>
    </RequireAccess>
  );
}

const styles = StyleSheet.create({
  // 24 entre la cabecera y el formulario, como en el diseño
  flex: { flex: 1, paddingTop: 16, gap: 24 },
});
