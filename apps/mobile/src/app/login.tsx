import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { signInWithPassword } from '@/features/auth/api/sign-in';
import { getLoginError, type LoginError } from '@/features/auth/login-errors';
import { isValidEmail } from '@/features/auth/validate-email';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { PillButton } from '@/features/onboarding/components/PillButton';
import { PillInput } from '@/features/onboarding/components/PillInput';
import { onboardingColors, onboardingText } from '@/theme/onboarding';

// Pantalla "Iniciar sesión" (UT login). Se abre desde la bienvenida. Al iniciar sesión se entra
// directamente a la app: el onboarding solo se muestra al crear una cuenta.
export default function LoginScreen() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<LoginError | null>(null);
  const [loading, setLoading] = useState(false);

  // PA Campos vacíos: el botón solo se puede pulsar con correo y contraseña escritos
  const canSubmit = email.trim() !== '' && password !== '' && !loading;

  const onSubmit = async () => {
    // PA Correo mal formado: se avisa sin llegar a contactar con Supabase
    if (!isValidEmail(email)) {
      setError({ message: 'Introduce un correo válido', showCreateAccount: false });
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await signInWithPassword(email, password);
    } catch (e) {
      // No se inicia sesión: se queda en esta pantalla con el motivo
      setError(await getLoginError(e, email));
      setLoading(false);
      return;
    }

    // PA Inicio de sesión correcto: aviso "Has iniciado sesión como (el correo)".
    // No hace falta navegar: al haber sesión, el layout raíz pasa solo de las pantallas
    // de entrada a la app.
    showToast(`Has iniciado sesión como ${email.trim()}`);
  };

  return (
    <OnboardingScreen>
      <Text style={onboardingText.title}>Inicia sesión</Text>

      <View style={styles.form}>
        <PillInput placeholder="Correo" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
        <PillInput placeholder="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />
        {error && (
          <Text style={styles.error}>
            {error.message}
            {/* PA No existe ninguna cuenta: enlace para registrarse */}
            {error.showCreateAccount ? (
              <>
                {'. '}
                <Link href="/register" replace style={styles.link}>
                  Crear cuenta
                </Link>
              </>
            ) : null}
            {/* PA Cuenta sin verificar: enlace a la pantalla del código */}
            {error.showVerify ? (
              <>
                {'. '}
                <Link href={{ pathname: '/verify-email', params: { email: email.trim(), from: 'login' } }} replace style={styles.link}>
                  Verificar cuenta
                </Link>
              </>
            ) : null}
          </Text>
        )}
      </View>

      <PillButton label={loading ? 'Iniciando sesión…' : 'Iniciar sesión'} onPress={onSubmit} disabled={!canSubmit} />
      <Text style={styles.footer}>
        ¿No tienes cuenta?{' '}
        <Link href="/register" replace style={styles.link}>
          Crear cuenta
        </Link>
      </Text>
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 32 },
  error: { ...onboardingText.body, color: onboardingColors.error, paddingHorizontal: 24 },
  link: { fontWeight: '700', textDecorationLine: 'underline' },
  footer: { ...onboardingText.body, textAlign: 'center' },
});
