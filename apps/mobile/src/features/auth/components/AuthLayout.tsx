import { router, useNavigation } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo } from '@/components/icons/Logo';
import { BackIcon } from '@/components/icons/UiIcons';
import { ScreenBackground } from '@/components/ScreenBackground';
import { GlassIconButton } from '@/components/ui/GlassIconButton';
import { colors } from '@/theme/colors';
import { fonts } from '@/theme/typography';

interface Props {
  title: string;
  // Logo del Onboarding encima del título (pantalla de entrada: «Inicia sesión»)
  showLogo?: boolean;
  // Flecha para volver al login (registro y verificación). El login, que es la entrada, no la lleva
  showBack?: boolean;
  children: ReactNode;
}

// Estructura de las pantallas de acceso (diseño «INICIO»): degradado, título grande centrado
// y el formulario debajo. Son pantallas normales; registro y verificación llevan una flecha para
// volver al login (no está en el diseño).
export function AuthLayout({ title, showLogo = false, showBack = false, children }: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();

  // Vuelve atrás si hay pantalla anterior; si no (p. ej. tras una redirección), abre el login
  function goToLogin() {
    if (navigation.canGoBack()) router.back();
    else router.replace('/login');
  }

  return (
    <ScreenBackground>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]}
          keyboardShouldPersistTaps="handled"
        >
          {showBack ? (
            <GlassIconButton icon={<BackIcon />} onPress={goToLogin} accessibilityLabel="Volver al inicio de sesión" />
          ) : null}
          {showLogo ? (
            <View style={styles.logo}>
              <Logo width={72} />
            </View>
          ) : null}
          <Text style={[styles.title, showLogo && styles.titleWithLogo]}>{title}</Text>
          <View style={styles.form}>{children}</View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 16, gap: 32 },
  logo: { alignItems: 'center', marginTop: 48 },
  // 48 SemiBold, tracking −4 %
  title: {
    fontFamily: fonts.semiBold,
    fontSize: 48,
    lineHeight: 50,
    letterSpacing: -1.92,
    color: colors.ink,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 72,
  },
  titleWithLogo: { marginTop: 0 },
  form: { gap: 32 },
});
