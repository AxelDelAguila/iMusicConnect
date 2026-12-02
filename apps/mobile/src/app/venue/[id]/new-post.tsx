import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { CreatePostForm } from '@/features/posts/components/create-post-form';

// «CREAR PUBLICACIÓN» en nombre de una sala (UT Sala crea una publicación).
// Mismo formulario que el de los artistas.
export default function NewVenuePostScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    // Tiene que gestionar la sala de la URL (mismo criterio que posts_insert)
    <RequireAccess allow={(a) => a.postAuthors.some((p) => p.type === 'venue' && p.id === id)}>
      <ScreenBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ModalHeader title="Nueva publicación" onClose={() => router.back()} />
          <CreatePostForm author={{ type: 'venue', id }} onSuccess={() => router.back()} />
        </SafeAreaView>
      </ScreenBackground>
    </RequireAccess>
  );
}

const styles = StyleSheet.create({
  // 24 entre la cabecera y el formulario, como en el diseño
  flex: { flex: 1, paddingTop: 16, gap: 24 },
});
