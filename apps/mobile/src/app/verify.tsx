import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { resendConfirmationCode, verifyEmailCode } from '@/features/auth/api/verify-email';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { PillButton } from '@/features/onboarding/components/PillButton';
import { PillInput } from '@/features/onboarding/components/PillInput';
import { onboardingColors, onboardingFonts, onboardingText } from '@/theme/onboarding';

const MIN_CODE_LENGTH = 6;

// Verificación del correo: se pide el código que llega por email tras crear la cuenta.
// Al confirmarlo se inicia la sesión y la app pasa sola a las pestañas.
export default function VerifyScreen() {
  const { showToast } = useToast();
  const { signUpEmail, finishVerification } = useOnboarding();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const email = signUpEmail ?? '';
  const canSubmit = code.trim().length >= MIN_CODE_LENGTH && !loading;

  const onVerify = async () => {
    setError(null);
    setLoading(true);
    try {
      await verifyEmailCode(email, code);
    } catch (e) {
      console.warn('Error al verificar el código', e);
      setError('El código no es correcto o ha caducado');
      setLoading(false);
      return;
    }
    showToast('Cuenta verificada');
    finishVerification();
  };

  const onResend = async () => {
    setError(null);
    setResending(true);
    try {
      await resendConfirmationCode(email);
      showToast('Te hemos enviado un código nuevo');
    } catch (e) {
      console.warn('Error al reenviar el código', e);
      setError('No se ha podido reenviar el código. Inténtalo de nuevo en un minuto.');
    } finally {
      setResending(false);
    }
  };

  return (
    <OnboardingScreen>
      <View style={styles.header}>
        <Text style={onboardingText.title}>Verifica tu correo</Text>
        <Text style={styles.subtitle}>Te hemos enviado un código a {email}</Text>
      </View>

      <View style={styles.form}>
        <PillInput
          placeholder="Código de verificación"
          keyboardType="number-pad"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={10}
          value={code}
          onChangeText={setCode}
        />
        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      <View>
        <PillButton label={loading ? 'Verificando…' : 'Verificar'} onPress={onVerify} disabled={!canSubmit} />
        <PillButton label={resending ? 'Enviando…' : 'Reenviar código'} variant="outline" onPress={onResend} disabled={resending || loading} />
      </View>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  header: { gap: 8 },
  subtitle: { ...onboardingText.body, fontFamily: onboardingFonts.regular, fontSize: 20, lineHeight: 24, textAlign: 'center' },
  form: { gap: 16 },
  error: { ...onboardingText.body, color: onboardingColors.error, paddingHorizontal: 24 },
});
