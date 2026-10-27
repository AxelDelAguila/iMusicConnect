// TEMPORAL (web): react-native-maps no funciona en navegador.
// Metro usa este archivo solo en web; iOS/Android usan MapScreen.tsx.
// Eliminar cuando se vuelva a probar en móvil (tras subir a Expo SDK 58).
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '@/theme/colors';

export function MapScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Mapa</Text>
      <Text style={styles.text}>El mapa solo está disponible en la app móvil.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, padding: 20, backgroundColor: colors.background },
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  text: { color: colors.textMuted, textAlign: 'center' },
});
