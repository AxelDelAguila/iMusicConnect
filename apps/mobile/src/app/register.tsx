import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { signUp } from '@/features/auth/api/sign-up';
import { getSignUpError, type SignUpError } from '@/features/auth/signup-errors';
import { isValidEmail } from '@/features/auth/validate-email';

const MIN_PASSWORD_LENGTH = 8;

// Pantalla "Crear cuenta" (UT registro). Se abre desde el enlace "Crear cuenta" del login.
export default function RegisterScreen() {
  const { showToast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState<SignUpError | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // Pasa a true la primera vez que se pulsa "Crear cuenta": desde entonces se marcan los campos vacíos
  const [triedSubmit, setTriedSubmit] = useState(false);

  // Qué campos están vacíos (se recalcula con cada letra que se escribe)
  const empty = {
    username: username.trim() === '',
    email: email.trim() === '',
    password: password === '',
    repeatPassword: repeatPassword === '',
  };

  const onSubmit = async () => {
    // PA Campos vacíos: no se crea la cuenta y cada campo vacío se marca en rojo
    setTriedSubmit(true);
    if (empty.username || empty.email || empty.password || empty.repeatPassword) {
      setError(null);
      setNotice(null);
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
    if (password !== repeatPassword) {
      setError({ message: 'Las contraseñas no coinciden', showLogin: false });
      return;
    }

    setError(null);
    setNotice(null);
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
      // PA Registro correcto: "¡Bienvenido/a, [usuario]!" y pantalla de inicio con la sesión iniciada
      showToast(`¡Bienvenido/a, ${username.trim()}!`);
      router.dismissTo('/');
    } else {
      // "Confirm email" activado en Supabase: la sesión no se inicia hasta confirmar el correo
      setNotice(`¡Bienvenido/a, ${username.trim()}! Te hemos enviado un correo a ${email.trim()} para confirmar tu cuenta.`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <RequiredInput showRequired={triedSubmit && empty.username} placeholder="Nombre de usuario" autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} />
      <RequiredInput showRequired={triedSubmit && empty.email} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <RequiredInput showRequired={triedSubmit && empty.password} placeholder="Contraseña (mínimo 8 caracteres)" secureTextEntry value={password} onChangeText={setPassword} />
      <RequiredInput showRequired={triedSubmit && empty.repeatPassword} placeholder="Repetir contraseña" secureTextEntry value={repeatPassword} onChangeText={setRepeatPassword} />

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
      {notice && <Text style={styles.notice}>{notice}</Text>}
      <Button title={loading ? 'Creando cuenta…' : 'Crear cuenta'} onPress={onSubmit} disabled={loading} />
    </ScrollView>
  );
}

// Campo de texto obligatorio: si showRequired es true, el borde se pone rojo y aparece el mensaje debajo
function RequiredInput({ showRequired, ...inputProps }: TextInputProps & { showRequired: boolean }) {
  return (
    <View style={styles.field}>
      <TextInput style={[styles.input, showRequired && styles.inputError]} {...inputProps} />
      {showRequired && <Text style={styles.error}>Este campo es obligatorio</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, gap: 12, justifyContent: 'center' },
  field: { gap: 4 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  inputError: { borderColor: '#c00' },
  error: { color: '#c00' },
  link: { fontWeight: '700', textDecorationLine: 'underline' },
  notice: { color: '#1b5e20' },
});