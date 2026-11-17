import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Button, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { useToast } from '@/components/ToastProvider';
import { RESEND_COOLDOWN_SECONDS, resendConfirmation } from '@/features/auth/api/resend-confirmation';
import { verifyEmail } from '@/features/auth/api/verify-email';
import { getVerifyError } from '@/features/auth/verify-errors';

const CODE_LENGTH = 6;

// Pantalla "Verificar correo" (UT verificación de cuenta). Llega con ?email=...
// - Desde "Crear cuenta": el código ya se ha enviado al registrarse.
// - Desde "Iniciar sesión" (?from=login): la cuenta existe sin verificar, se envía un código nuevo al abrir.
export default function VerifyEmailScreen() {
  const { email, from } = useLocalSearchParams<{ email?: string; from?: string }>();
  const { showToast } = useToast();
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

    // PA Código correcto: cuenta verificada, sesión iniciada y bienvenida en la pantalla de inicio
    showToast(username ? `¡Bienvenido/a, ${username}!` : '¡Cuenta verificada!');
    router.dismissTo('/');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        Introduce el código de {CODE_LENGTH} dígitos que te hemos enviado a <Text style={styles.bold}>{email}</Text>
      </Text>
      <TextInput
        style={styles.code}
        placeholder={'0'.repeat(CODE_LENGTH)}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, ''))}
      />
      {error && <Text style={styles.error}>{error}</Text>}
      {notice && <Text style={styles.notice}>{notice}</Text>}
      <Button title={loading ? 'Verificando…' : 'Verificar'} onPress={onSubmit} disabled={!canSubmit} />

      <Pressable onPress={onResend} disabled={cooldown > 0}>
        <Text style={[styles.link, cooldown > 0 && styles.linkDisabled]}>
          {cooldown > 0 ? `Reenviar código en ${cooldown} s` : '¿No te ha llegado? Reenviar código'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12, justifyContent: 'center' },
  text: { fontSize: 15 },
  bold: { fontWeight: '700' },
  code: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, fontSize: 24, letterSpacing: 8, textAlign: 'center' },
  error: { color: '#c00' },
  notice: { color: '#1b5e20' },
  link: { textAlign: 'center', fontWeight: '700', textDecorationLine: 'underline' },
  linkDisabled: { color: '#888', fontWeight: '400', textDecorationLine: 'none' },
});
