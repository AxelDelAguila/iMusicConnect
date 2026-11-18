
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { ToastProvider } from '@/components/ToastProvider';
import { useSession } from '@/features/auth/api/use-session';
import { FollowsProvider } from '@/features/follows/FollowsContext';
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
      {/* Seguimientos compartidos entre pantallas (guardados en la cuenta del usuario) */}
      <FollowsProvider>
        {/* Mensajes breves visibles en todas las pantallas */}
        <ToastProvider>
          <StatusBar style="dark" />
          <Stack>
            {/* Públicas: la app abre directamente en las pestañas */}
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="artists/[id]" options={{ headerShown: false }} />
            <Stack.Screen name="events/[id]" options={{ headerShown: false }} />
            <Stack.Screen
              name="users/[id]"
              options={{
                title: 'Perfil de usuario',
                headerBackButtonDisplayMode: 'minimal',
              }}
            />

            {/* Requieren sesión (RLS): publicar y crear eventos */}
            <Stack.Protected guard={!!session}>
              <Stack.Screen name="artist/[id]/new-post" options={{ title: 'Nueva publicación', presentation: 'modal' }} />
              <Stack.Screen name="events/new" options={{ title: 'Nuevo evento', presentation: 'modal' }} />
            </Stack.Protected>

            {/* Login como modal. No va en un Stack.Protected: al iniciar sesión, la propia pantalla
                decide adónde volver (Cerca de mí, o el perfil si se abrió desde "Seguir") */}
            <Stack.Screen name="login" options={{ title: 'Iniciar sesión', presentation: 'modal' }} />
            <Stack.Screen name="register" options={{ title: 'Crear cuenta', presentation: 'modal' }} />
            <Stack.Screen name="verify-email" options={{ title: 'Verificar correo', presentation: 'modal' }} />
          </Stack>
        </ToastProvider>
      </FollowsProvider>
    </AppProvider>
  );
}
