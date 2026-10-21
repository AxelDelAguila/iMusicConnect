import { Stack } from 'expo-router';
import { FollowsProvider } from '../features/follows/FollowsContext';

// Navegador principal de la app: cada archivo de src/app es una pantalla
export default function RootLayout() {
  return (
    // Envuelve todas las pantallas para que compartan qué artistas se siguen
    <FollowsProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </FollowsProvider>
  );
}