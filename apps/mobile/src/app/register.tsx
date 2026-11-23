import { Link, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { signUp } from '@/features/auth/api/sign-up';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PillInput } from '@/features/auth/components/PillInput';
import { getSignUpError, type SignUpError } from '@/features/auth/signup-errors';
import { isValidEmail } from '@/features/auth/validate-email';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

const MIN_PASSWORD_LENGTH = 8;

// Pantalla "Crear cuenta" (UT registro, diseño final «INICIO»). Se abre desde el enlace "Crear cuenta" del login.
// Como en el diseño, tres campos: sin «Repetir contraseña».
export default function RegisterScreen() {
  const { showToast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<SignUpError | null>(null);
  const [loading, setLoading] = useState(false);
  // Pasa a true la primera vez que se pulsa "Continuar": desde entonces se marcan los campos vacíos
  const [triedSubmit, setTriedSubmit] = useState(false);

  // Qué campos están vacíos (se recalcula con cada letra que se escribe)
  const empty = {
    username: username.trim() === '',
    email: email.trim() === '',
    password: password === '',
  };

  const onSubmit = async () => {
    // PA Campos vacíos: no se crea la cuenta y cada campo vacío se marca en rojo
    setTriedSubmit(true);
    if (empty.username || empty.email || empty.password) {
      setError(null);
      return;
    }

    // Comprobaciones antes de contactar con Supabase (los textos se ajustarán en sus PA)
    if (!isValidEmail(email)) {
      setError({ message: 'Introduce un correo válido', showLogin: false });
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError({ message: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`, showLogin: false });
      return;
    }

    setError(null);
    setLoading(true);
    let hasSession: boolean;
    try {
      ({ hasSession } = await signUp({ username, email, password }));
    } catch (e) {
      // No se crea la cuenta; el formulario conserva lo escrito
      setError(getSignUpError(e));
      setLoading(false);
      return;
    }
    setLoading(false);

    if (hasSession) {
      // PA Registro correcto: "¡Bienvenido/a, [usuario]!". Con la sesión iniciada, el router
      // lleva solo a la pantalla de inicio
      showToast(`¡Bienvenido/a, ${username.trim()}!`);
    } else {
      // "Confirm email" activado en Supabase: la sesión no se inicia hasta verificar el correo con el código
      router.replace({ pathname: '/verify-email', params: { email: email.trim() } });
    }
  };

  return (
    <AuthLayout title="Crea tu cuenta" showBack>
      <PillInput
        showRequired={triedSubmit && empty.username}
        placeholder="Nombre de usuario"
        autoCapitalize="none"
        autoCorrect={false}
        value={username}
        onChangeText={setUsername}
      />
      <PillInput
        showRequired={triedSubmit && empty.email}
        placeholder="Correo"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <PillInput
        showRequired={triedSubmit && empty.password}
        placeholder="Contraseña (mínimo 8 caracteres)"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && (
        <Text style={[typography.body, styles.error]}>
          {error.message}
          {/* PA Correo ya registrado: enlace para iniciar sesión */}
          {error.showLogin ? (
            <>
              {'. '}
              <Link href="/login" replace style={styles.link}>
                Iniciar sesión
              </Link>
            </>
          ) : null}
        </Text>
      )}
      <CtaButton label="Continuar" loading={loading} onPress={() => void onSubmit()} />
      <Text style={[typography.bodyLarge, styles.footer]}>
        ¿Ya tienes cuenta?{' '}
        <Link href="/login" replace style={styles.link}>
          Inicia sesión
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
