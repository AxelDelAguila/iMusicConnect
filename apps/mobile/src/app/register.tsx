import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { signUp } from '@/features/auth/api/sign-up';
import { getSignUpError, type SignUpError } from '@/features/auth/signup-errors';
import { isValidEmail } from '@/features/auth/validate-email';
import { useOnboarding } from '@/features/onboarding/OnboardingContext';
import { OnboardingScreen } from '@/features/onboarding/components/OnboardingScreen';
import { PillButton } from '@/features/onboarding/components/PillButton';
import { PillInput } from '@/features/onboarding/components/PillInput';
import { onboardingColors, onboardingText } from '@/theme/onboarding';

const MIN_PASSWORD_LENGTH = 8;

// Pantalla "Crea tu cuenta" (UT registro). Se abre desde la bienvenida. Al crear la cuenta
// se pasa al onboarding (ciudad, géneros y tipo de usuario).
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
      console.warn('Error al crear la cuenta', e);
      cancelSignUp();
      setError(getSignUpError(e));
      setLoading(false);
      return;
    }

    // PA Registro correcto: "¡Bienvenido/a, [usuario]!" y se pasa al onboarding.
    // Con "Confirm email" activado en Supabase aún no hay sesión (hasSession es false):
    // el onboarding se muestra igual y al terminar se recuerda confirmar el correo.
    if (hasSession) showToast(`¡Bienvenido/a, ${username.trim()}!`);
    startOnboarding(email.trim());
  };

  return (
    <OnboardingScreen>
      <Text style={onboardingText.title}>Crea tu cuenta</Text>

      <View style={styles.form}>
        <PillInput
          placeholder="Nombre de usuario"
          autoCapitalize="none"
          autoCorrect={false}
          value={username}
          onChangeText={setUsername}
          errorMessage={triedSubmit && empty.username ? 'Este campo es obligatorio' : undefined}
        />
        <PillInput
          placeholder="Correo"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          errorMessage={triedSubmit && empty.email ? 'Este campo es obligatorio' : undefined}
        />
        <PillInput
          placeholder="Contraseña"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          errorMessage={triedSubmit && empty.password ? 'Este campo es obligatorio' : undefined}
        />
        {error && (
          <Text style={styles.error}>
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
      </View>

      <PillButton label={loading ? 'Creando cuenta…' : 'Continuar'} onPress={onSubmit} disabled={loading} />
    </OnboardingScreen>
  );
}

const styles = StyleSheet.create({
  form: { gap: 32 },
  error: { ...onboardingText.body, color: onboardingColors.error, paddingHorizontal: 24 },
  link: { fontWeight: '700', textDecorationLine: 'underline' },
});
