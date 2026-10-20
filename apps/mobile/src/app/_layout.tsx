import { Stack } from 'expo-router';

// Navegador principal de la app: cada archivo de src/app es una pantalla
export default function RootLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}