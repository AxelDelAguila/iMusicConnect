import type { ReactNode } from 'react';
import { Image, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { onboardingColors } from '@/theme/onboarding';

const background = require('../../../../assets/onboarding/background.jpg');

interface Props {
  children: ReactNode;
  /** Centra el contenido en vertical (pantalla de bienvenida). */
  centered?: boolean;
}

// Marco común de las pantallas de entrada: fondo naranja con manchas de color,
// contenido con 16px de margen lateral y ancho máximo de 393 (el del diseño).
export function OnboardingScreen({ children, centered = false }: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <Image source={background} style={StyleSheet.absoluteFill} resizeMode="cover" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 24 },
          centered && styles.centered,
        ]}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: onboardingColors.orange01 },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 393,
    alignSelf: 'center',
    paddingHorizontal: 16,
    gap: 40,
  },
  centered: { justifyContent: 'center' },
});
