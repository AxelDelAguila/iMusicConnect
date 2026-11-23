import { router } from 'expo-router';
import { Image, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { PillButton } from '@/features/onboarding/components/PillButton';

const logo = require('../../assets/onboarding/logo-m.png');

// Segunda pantalla: las dos formas de entrar, a elegir por el usuario.
export default function AccessScreen() {
  const insets = useSafeAreaInsets();

  return (
    <OnboardingScreen centered>
      <View style={styles.buttons}>
        <PillButton label="Iniciar sesión" onPress={() => router.push('/login')} />
        <PillButton label="Crear cuenta" variant="outline" onPress={() => router.push('/register')} />
      </View>
      <Image source={logo} style={[styles.logo, { bottom: insets.bottom + 24 }]} resizeMode="contain" />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  buttons: { gap: 8 },
  logo: { position: 'absolute', alignSelf: 'center', width: 48, height: 40 },
});
