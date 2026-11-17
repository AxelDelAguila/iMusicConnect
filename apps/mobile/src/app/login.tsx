import { Link, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { signInWithPassword } from '@/features/auth/api/sign-in';
import { getLoginError, type LoginError } from '@/features/auth/login-errors';
import { isValidEmail } from '@/features/auth/validate-email';

// Pantalla "Iniciar sesión" (UT login). Se abre como modal desde Perfil o al intentar
// seguir a una artista sin sesión (UT 909): en ese caso llega con ?from=follow.
export default function LoginScreen() {
  const { from } = useLocalSearchParams<{ from?: string }>();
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

    // PA Inicio de sesión correcto: aviso "Has iniciado sesión como (el correo)"
    showToast(`Has iniciado sesión como ${email.trim()}`);
    if (from === 'follow' && router.canGoBack()) {
      // Desde "Seguir": se vuelve a la pantalla anterior con la artista ya seguida (UT 909)
      router.back();
    } else {
      // Desde Perfil: se va a la pantalla de inicio ("Cerca de mí")
      router.dismissTo('/');
    }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Contraseña" secureTextEntry value={password} onChangeText={setPassword} />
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
      <Button title={loading ? 'Iniciando sesión…' : 'Iniciar sesión'} onPress={onSubmit} disabled={!canSubmit} />
      <Text style={styles.footer}>
        ¿No tienes cuenta?{' '}
        <Link href="/register" replace style={styles.link}>
          Crear cuenta
        </Link>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, justifyContent: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12 },
  error: { color: '#c00' },
  link: { fontWeight: '700', textDecorationLine: 'underline' },
  footer: { textAlign: 'center', marginTop: 8 },
});