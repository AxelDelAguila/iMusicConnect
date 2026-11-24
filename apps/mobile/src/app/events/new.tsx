import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenBackground } from '@/components/ScreenBackground';
import { ModalHeader } from '@/components/ui/ModalHeader';
import { useSession } from '@/features/auth/api/use-session';
import { RequireAccess } from '@/features/auth/components/RequireAccess';
import { CreateEventForm } from '@/features/events/components/create-event-form';

// «Nuevo evento», con el mismo aspecto que «Nueva publicación»
export default function NewEventScreen() {
  const { session } = useSession();
  if (!session) return null; // el guard de _layout ya redirige a la bienvenida

  return (
    <RequireAccess allow={(a) => a.canCreateEvent}>
      <ScreenBackground>
        <SafeAreaView style={styles.flex} edges={['top']}>
          <ModalHeader title="Nuevo evento" onClose={() => router.back()} />
          <CreateEventForm userId={session.user.id} onSuccess={() => router.back()} />
        </SafeAreaView>
      </ScreenBackground>
    </RequireAccess>
  );
}

const styles = StyleSheet.create({
  // 24 entre la cabecera y el formulario, como en «Nueva publicación»
  flex: { flex: 1, paddingTop: 16, gap: 24 },
});
