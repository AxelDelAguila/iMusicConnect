import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { RESEND_COOLDOWN_SECONDS, resendConfirmation } from '@/features/auth/api/resend-confirmation';
import { verifyEmail } from '@/features/auth/api/verify-email';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PillInput } from '@/features/auth/components/PillInput';
import { getVerifyError } from '@/features/auth/verify-errors';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

const CODE_LENGTH = 8;

// Pantalla "Verificar correo" (UT verificación de cuenta). Sin diseño propio: mismo estilo que «Crea tu cuenta».
// Llega con ?email=...
// - Desde "Crear cuenta": se muestra tras el onboarding; el código ya se envió al registrarse.
// - Desde "Iniciar sesión" (?from=login): la cuenta existe sin verificar, se envía un código nuevo al abrir.
export default function VerifyEmailScreen() {
  const { email, from } = useLocalSearchParams<{ email?: string; from?: string }>();
  const { showToast } = useToast();
  const { finishVerification } = useOnboarding();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(from === 'login' ? 0 : RESEND_COOLDOWN_SECONDS);

  // Cuenta atrás para poder pedir otro código
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const onResend = async () => {
    if (!email) return;
    setError(null);
    setNotice(null);
    try {
      await resendConfirmation(email);
      // PA Reenviar código: aviso y nueva cuenta atrás
      setNotice(`Te hemos enviado un código nuevo a ${email}`);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (e) {
      setError(getVerifyError(e));
    }
  };

  // Desde el login la cuenta lleva tiempo sin verificar: se envía un código nuevo al abrir
  useEffect(() => {
    if (from === 'login') onResend();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!email) return <Redirect href="/register" />;

  const canSubmit = code.length === CODE_LENGTH && !loading;

  const onSubmit = async () => {
    setError(null);
    setNotice(null);
    setLoading(true);
    let username: string | null;
    try {
      ({ username } = await verifyEmail(email, code));
    } catch (e) {
      // No se verifica: se queda en esta pantalla con el motivo
      setError(getVerifyError(e));
      setLoading(false);
      return;
    }
    setLoading(false);

    // PA Código correcto: cuenta verificada y sesión iniciada; el router lleva solo a la pantalla
    // de inicio, donde se ve la bienvenida
    showToast(username ? `¡Bienvenido/a, ${username}!` : '¡Cuenta verificada!');
    finishVerification();
  };

  return (
    <AuthLayout title="Verifica tu correo" showBack>
      <Text style={typography.bodyLarge}>
        Introduce el código de {CODE_LENGTH} dígitos que te hemos enviado a <Text style={styles.bold}>{email}</Text>
      </Text>
      <PillInput
        style={styles.code}
        placeholder={'0'.repeat(CODE_LENGTH)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, ''))}
        accessibilityLabel="Código de verificación"
      />
      {error && <Text style={[typography.body, styles.error]}>{error}</Text>}
      {notice && <Text style={typography.body}>{notice}</Text>}
      <CtaButton label="Verificar" loading={loading} disabled={!canSubmit} onPress={() => void onSubmit()} />

      <Pressable onPress={onResend} disabled={cooldown > 0} accessibilityRole="button">
        <Text style={[typography.bodyLarge, styles.link, cooldown > 0 && styles.linkDisabled]}>
          {cooldown > 0 ? `Reenviar código en ${cooldown} s` : '¿No te ha llegado? Reenviar código'}
        </Text>
      </Pressable>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  bold: { fontFamily: fonts.semiBold },
  // El código se lee mejor grande y espaciado
  code: { fontSize: 24, lineHeight: 28, letterSpacing: 8, textAlign: 'center' },
  error: { color: colors.danger },
  link: { textAlign: 'center', textDecorationLine: 'underline' },
  linkDisabled: { opacity: 0.6, textDecorationLine: 'none' },
});
