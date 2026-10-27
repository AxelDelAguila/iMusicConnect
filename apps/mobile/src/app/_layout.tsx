import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { useSession } from '@/features/auth/api/use-session';
import { FollowsProvider } from '@/features/follows/FollowsContext';
import { mockInitialFollowedIds } from '@/features/follows/mocks/mockFollows';
import { AppProvider } from '@/providers/app-provider';

export default function RootLayout() {
  const { session, isLoading } = useSession();

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <AppProvider>
      {/* Seguimientos compartidos entre pantallas (de momento en memoria con mocks) */}
      <FollowsProvider initialFollowedIds={mockInitialFollowedIds}>
        <StatusBar style="dark" />
        <Stack>
          <Stack.Protected guard={!!session}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="artists/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="artist/[id]/new-post" options={{ title: 'Nueva publicación', presentation: 'modal' }} />
            <Stack.Screen name="events/new" options={{ title: 'Nuevo evento', presentation: 'modal' }} />
          </Stack.Protected>
          <Stack.Protected guard={!session}>
            <Stack.Screen name="login" options={{ title: 'Iniciar sesión' }} />
          </Stack.Protected>
        </Stack>
      </FollowsProvider>
    </AppProvider>
  );
}
