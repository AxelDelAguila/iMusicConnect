import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { CtaButton } from '@/components/ui/CtaButton';
import { signUp } from '@/features/auth/api/sign-up';
import { AuthLayout } from '@/features/auth/components/AuthLayout';
import { PillInput } from '@/features/auth/components/PillInput';
import { getSignUpError, type SignUpError } from '@/features/auth/signup-errors';
import { isValidEmail } from '@/features/auth/validate-email';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { colors } from '@/theme/colors';
import { fonts, typography } from '@/theme/typography';

const MIN_PASSWORD_LENGTH = 8;

// Pantalla "Crear cuenta" (UT registro, diseño final «INICIO»). Se abre desde la pantalla de acceso
// o desde el enlace "Crear cuenta" del login. Como en el diseño, tres campos: sin «Repetir contraseña».
// Al crear la cuenta se pasa al onboarding (ciudad, géneros y tipo de usuario).
export default function RegisterScreen() {
  const { showToast } = useToast();
  const { beginSignUp, cancelSignUp, startOnboarding } = useOnboarding();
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
    // Mientras se crea la cuenta, el layout mantiene esta pantalla aunque la sesión se inicie
    // antes de que termine la petición (si no, se vería un instante la app).
    beginSignUp();
    let hasSession: boolean;
    try {
      ({ hasSession } = await signUp({ username, email, password }));
    } catch (e) {
      // No se crea la cuenta; el formulario conserva lo escrito
      cancelSignUp();
      setError(getSignUpError(e));
      setLoading(false);
      return;
    }
    setLoading(false);

    // PA Registro correcto: "¡Bienvenido/a, [usuario]!" y se pasa al onboarding.
    // Con "Confirm email" activado en Supabase aún no hay sesión (hasSession es false):
    // el onboarding se muestra igual y al terminar se pide el código del correo.
    if (hasSession) showToast(`¡Bienvenido/a, ${username.trim()}!`);
    startOnboarding(email.trim());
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
