import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { signInWithPassword } from '@/features/auth/api/sign-in';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PillInput } from '@/features/auth/components/PillInput';
import { getLoginError, type LoginError } from '@/features/auth/login-errors';
import { isValidEmail } from '@/features/auth/validate-email';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

// Pantalla "Iniciar sesión" (UT login): la entrada de la app. Toda la app requiere sesión,
// así que sin ella el router trae aquí (ver app/_layout.tsx). Sin diseño propio: mismo estilo
// que «Crea tu cuenta», con el logo del Onboarding.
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
    // Con la sesión iniciada, el router lleva solo a la pantalla de inicio ("Cerca de mí").
    showToast(`Has iniciado sesión como ${email.trim()}`);
  };

  return (
    <AuthLayout title="Inicia sesión" showLogo>
      <PillInput
        placeholder="Correo"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <PillInput placeholder="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />
      {error && (
        <Text style={[typography.body, styles.error]}>
          {error.message}
          {/* PA No existe ninguna cuenta: enlace para registrarse */}
          {error.showCreateAccount ? (
            <>
              {'. '}
              <Link href="/register" style={styles.link}>
                Crear cuenta
              </Link>
            </>
          ) : null}
          {/* PA Cuenta sin verificar: enlace a la pantalla del código */}
          {error.showVerify ? (
            <>
              {'. '}
              <Link
                href={{ pathname: '/verify-email', params: { email: email.trim(), from: 'login' } }}
                style={styles.link}
              >
                Verificar cuenta
              </Link>
            </>
          ) : null}
        </Text>
      )}
      <CtaButton label="Iniciar sesión" loading={loading} disabled={!canSubmit} onPress={() => void onSubmit()} />
      <Text style={[typography.bodyLarge, styles.footer]}>
        ¿No tienes cuenta?{' '}
        <Link href="/register" style={styles.link}>
          Crear cuenta
        </Link>
      </Text>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  error: { color: colors.danger },
  link: { fontFamily: fonts.semiBold, textDecorationLine: 'underline', color: colors.ink },
  footer: { textAlign: 'center' },
});
