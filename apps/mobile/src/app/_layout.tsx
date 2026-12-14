import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';

import { ToastProvider } from '@/components/ToastProvider';
import { useSession } from '@/features/auth/api/use-session';
import { FollowsProvider } from '@/features/follows/FollowsContext';
import { OnboardingProvider, useOnboarding } from '@/features/onboarding/OnboardingContext';
import { useFlushPendingOnboarding } from '@/features/onboarding/hooks/use-flush-pending-onboarding';
import { AppProvider } from '@/providers/app-provider';
import { fontAssets } from '@/theme/typography';

export default function RootLayout() {
  return (
    <AppProvider>
      {/* Seguimientos compartidos entre pantallas (guardados en la cuenta del usuario) */}
      <FollowsProvider>
        {/* Mensajes breves visibles en todas las pantallas */}
        <ToastProvider>
          <OnboardingProvider>
            <StatusBar style="dark" />
            <RootNavigator />
          </OnboardingProvider>
        </ToastProvider>
      </FollowsProvider>
    </AppProvider>
  );
}

function RootNavigator() {
  const { session, isLoading } = useSession();
  const { phase, signUpEmail } = useOnboarding();
  // Preferencias del onboarding pendientes de guardar (se rellenaron sin sesión)
  useFlushPendingOnboarding(session?.user.email);
  // Rethink Sans (diseño final). Si falla la carga se sigue con la fuente del sistema.
  const [fontsLoaded, fontError] = useFonts(fontAssets);

  if (isLoading || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator />
      </View>
    );
  }

  // Toda la app requiere sesión. Sin sesión se ve la bienvenida (con Iniciar sesión / Crear cuenta).
  // Mientras se crea la cuenta se mantiene aunque la sesión ya exista, y justo después se muestra el
  // onboarding (solo al registrarse, nunca al iniciar sesión) y, si falta confirmar el correo, la
  // pantalla del código. Con sesión y sin flujo en curso se ve la app.
  const showAuth = phase === 'signingUp' || (phase === 'idle' && !session);
  const showOnboarding = phase === 'onboarding';
  const showVerify = phase === 'verifying';
  const showApp = phase === 'idle' && !!session;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* Al dejar de ser accesibles (sesión iniciada o cuenta creada) se va a donde toca; sin sesión, a la bienvenida */}
      <Stack.Protected guard={showAuth} redirectTo={showOnboarding ? '/onboarding' : '/'}>
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
      </Stack.Protected>

      <Stack.Protected
        guard={showOnboarding}
        redirectTo={showVerify ? { pathname: '/verify-email', params: { email: signUpEmail ?? '' } } : '/'}
      >
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      </Stack.Protected>

      {/* Código de verificación del correo: tras el onboarding (cuenta recién creada) o desde el
          login cuando la cuenta existe sin verificar. Al verificar entra la sesión y se pasa a la app. */}
      <Stack.Protected guard={showVerify || showAuth} redirectTo="/">
        <Stack.Screen name="verify-email" />
      </Stack.Protected>

      <Stack.Protected guard={showApp} redirectTo="/welcome">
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
        {/* Requieren sesión (RLS): publicar, crear eventos, editar perfil y reseñar */}
        <Stack.Screen name="artist/[id]/new-post" options={{ presentation: 'modal' }} />
        <Stack.Screen name="artist/[id]/new-song" options={{ presentation: 'modal' }} />
        {/* Solicitud de contratación desde la ficha pública del artista */}
        <Stack.Screen name="artist/[id]/book" options={{ presentation: 'modal' }} />
        {/* Solicitudes enviadas y respuesta del artista (desde Ajustes) */}
        <Stack.Screen name="booking/sent" options={{ presentation: 'modal' }} />
        <Stack.Screen name="venue/[id]/new-post" options={{ presentation: 'modal' }} />
        {/* Sin cabecera nativa: la pantalla dibuja la suya (diseño final) */}
        <Stack.Screen name="events/new" options={{ presentation: 'modal' }} />
        <Stack.Screen name="profile/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="events/[id]/review" options={{ presentation: 'modal' }} />
      </Stack.Protected>
    </Stack>
  );
}
