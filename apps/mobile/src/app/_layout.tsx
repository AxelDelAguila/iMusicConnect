import { Stack } from 'expo-router';
import { FollowsProvider } from '../features/follows/FollowsContext';
import { mockInitialFollowedIds } from '../features/follows/mocks/mockFollows';

// Navegador principal de la app: cada archivo de src/app es una pantalla
export default function RootLayout() {
  return (
    // Envuelve todas las pantallas para que compartan qué artistas se siguen
    <FollowsProvider initialFollowedIds={mockInitialFollowedIds}>
      <Stack screenOptions={{ headerShown: false }} />
    </FollowsProvider>
  );
}