import { router } from 'expo-router';
import { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { signUp } from '@/features/auth/api/sign-up';
import { isValidEmail } from '@/features/auth/validate-email';

const MIN_PASSWORD_LENGTH = 8;

// Pantalla "Crear cuenta" (UT registro). Se abre desde el enlace "Crear cuenta" del login.
export default function RegisterScreen() {
  const { showToast } = useToast();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // El botón solo se puede pulsar con todos los campos rellenados
  const canSubmit =
    username.trim() !== '' &&
    email.trim() !== '' &&
    password !== '' &&
    repeatPassword !== '' &&
    !loading;

  const onSubmit = async () => {
    // Comprobaciones antes de contactar con Supabase (los textos se ajustarán en sus PA)
    if (!isValidEmail(email)) {
      setError('Introduce un correo válido');
      return;
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      setError(`La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres`);
      return;
    }
    if (password !== repeatPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setError(null);
    setNotice(null);
    setLoading(true);
    let hasSession: boolean;
    try {
      ({ hasSession } = await signUp({ username, email, password }));
    } catch {
      setError('No se ha podido crear la cuenta. Inténtalo de nuevo.');
      setLoading(false);
      return;
    }
    setLoading(false);

    if (hasSession) {
      // PA Registro correcto: "¡Bienvenido/a, [usuario]!" y pantalla de inicio con la sesión iniciada
      showToast(`¡Bienvenido/a, ${username.trim()}!`);
      router.dismissTo('/');
    } else {
      // Con "Confirm email" activado en Supabase, la sesión no se inicia hasta confirmar el correo
      setNotice(`Te hemos enviado un correo a ${email.trim()} para confirmar tu cuenta.`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextInput style={styles.input} placeholder="Nombre de usuario" autoCapitalize="none" autoCorrect={false} value={username} onChangeText={setUsername} />
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Contraseña (mínimo 8 caracteres)" secureTextEntry value={password} onChangeText={setPassword} />
      <TextInput style={styles.input} placeholder="Repetir contraseña" secureTextEntry value={repeatPassword} onChangeText={setRepeatPassword} />

      {error && <Text style={styles.error}>{error}</Text>}
      {notice && <Text style={styles.notice}>{notice}</Text>}
      <Button title={loading ? 'Creando cuenta…' : 'Crear cuenta'} onPress={onSubmit} disabled={!canSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 16, gap: 12, justifyContent: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  error: { color: '#c00' },
  notice: { color: '#1b5e20' },
});