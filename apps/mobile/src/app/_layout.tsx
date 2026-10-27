import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { useSession } from '@/features/auth/api/use-session';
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
      <StatusBar style="auto" />
      <Stack>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="index" options={{ title: 'Mis artistas' }} />
          <Stack.Screen name="artist/[id]/new-post" options={{ title: 'Nueva publicación', presentation: 'modal' }} />
          <Stack.Screen name="events/new" options={{ title: 'Nuevo evento', presentation: 'modal' }} />
          <Stack.Screen name="map" options={{ headerShown: false }} />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="login" options={{ title: 'Iniciar sesión' }} />
        </Stack.Protected>
      </Stack>
    </AppProvider>
  );
}
