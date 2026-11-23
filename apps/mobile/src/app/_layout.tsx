import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { ToastProvider } from '@/components/ToastProvider';
import { useSession } from '@/features/auth/api/use-session';
import { FollowsProvider } from '@/features/follows/FollowsContext';
import { AppProvider } from '@/providers/app-provider';
import { fontAssets } from '@/theme/typography';

export default function RootLayout() {
  const { session, isLoading } = useSession();
  // Rethink Sans (diseño final). Si falla la carga se sigue con la fuente del sistema.
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  if (isLoading || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  const signedIn = !!session;

  return (
    <AppProvider>
      {/* Seguimientos compartidos entre pantallas (guardados en la cuenta del usuario) */}
      <FollowsProvider>
        {/* Mensajes breves visibles en todas las pantallas */}
        <ToastProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false }}>
            {/* Toda la app requiere sesión. Sin ella, el router lleva a «Inicia sesión»; al iniciar
                sesión (o cerrarla) los guards cambian y el router redirige solo. */}
            <Stack.Protected guard={signedIn}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="artists/[id]" />
              <Stack.Screen name="events/[id]" />
              <Stack.Screen
                name="users/[id]"
                options={{
                  headerShown: true,
                  title: 'Perfil de usuario',
                  headerBackButtonDisplayMode: 'minimal',
                }}
              />
              <Stack.Screen name="artist/[id]/new-post" options={{ presentation: 'modal' }} />
              <Stack.Screen name="events/new" options={{ headerShown: true, title: 'Nuevo evento', presentation: 'modal' }} />
              <Stack.Screen name="events/[id]/review" options={{ presentation: 'modal' }} />
            </Stack.Protected>

            {/* Acceso: pantallas normales (no modales), solo sin sesión. La primera es la de entrada. */}
            <Stack.Protected guard={!signedIn}>
              <Stack.Screen name="login" />
              <Stack.Screen name="register" />
              <Stack.Screen name="verify-email" />
            </Stack.Protected>
          </Stack>
        </ToastProvider>
      </FollowsProvider>
    </AppProvider>
  );
}
