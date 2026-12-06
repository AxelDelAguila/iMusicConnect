import { router } from 'expo-router';
import { useEffect } from 'react';
import { Image, Pressable, StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { onboardingText } from '@/theme/onboarding';

const logo = require('../../assets/onboarding/logo-m.png');

const AUTO_ADVANCE_MS = 2500;

// Primera pantalla al abrir la app sin sesión: la bienvenida del diseño (solo título y logo).
// Pasa sola a Iniciar sesión a los pocos segundos, o antes si se toca la pantalla
// (desde ahí se llega a Crear cuenta).
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const goToLogin = () => router.replace('/login');

  useEffect(() => {
    const timer = setTimeout(goToLogin, AUTO_ADVANCE_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Pressable style={styles.fill} onPress={goToLogin} accessibilityRole="button" accessibilityLabel="Continuar">
      <OnboardingScreen centered>
        <Text style={onboardingText.title}>Bienvenido a iMusicConnect</Text>
        <Image source={logo} style={[styles.logo, { bottom: insets.bottom + 24 }]} resizeMode="contain" />
      </OnboardingScreen>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  logo: { position: 'absolute', alignSelf: 'center', width: 48, height: 40 },
});
