import Constants from 'expo-constants';
import { z } from 'zod';

// Acceso estático a process.env: Expo solo inlinea EXPO_PUBLIC_* escritos literalmente.
const envSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.string().url(),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  // URL del server Express (Overview de IA). Opcional: si falta o apunta a
  // localhost, se deriva la IP del servidor de desarrollo de Expo.
  EXPO_PUBLIC_SERVER_URL: z.string().url().optional(),
});

const parsed = envSchema.safeParse({
  EXPO_PUBLIC_SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL,
  EXPO_PUBLIC_SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
  // '' (variable vacía en .env) se trata como no definida
  EXPO_PUBLIC_SERVER_URL: process.env.EXPO_PUBLIC_SERVER_URL || undefined,
});

if (!parsed.success) {
  throw new Error(
    `Variables de entorno inválidas en apps/mobile/.env: ${parsed.error.issues
      .map((i) => i.path.join('.'))
      .join(', ')}`,
  );
}

export const env = parsed.data;

/**
 * Host del servidor de desarrollo de Expo (Metro), por ejemplo
 * "192.168.1.51:8081". Solo existe durante el desarrollo con Expo CLI.
 */
function devServerHost(): string | undefined {
  const hostUri = Constants.expoConfig?.hostUri;
  if (!hostUri) return undefined;

  // Algunas versiones incluyen esquema ("exp://192.168.1.51:8081").
  const clean = hostUri.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');

  // IPv6, p. ej. "[::1]:8081" -> "[::1]"
  if (clean.startsWith('[')) {
    const end = clean.indexOf(']');
    return end > 0 ? clean.slice(0, end + 1) : undefined;
  }

  const host = clean.split(':')[0];
  return host || undefined;
}

/** En un móvil físico "localhost" es el propio teléfono, no tu PC. */
function isLoopbackUrl(url: string): boolean {
  return /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|\/|$)/i.test(url);
}

const devHost = devServerHost();
const derivedServerUrl = devHost ? `http://${devHost}:4000` : undefined;

/**
 * URL base del server Express.
 * Si `.env` apunta a localhost pero Expo conoce la IP de tu PC, se prefiere
 * esa IP para que la app funcione en un teléfono real. Un valor explícito
 * no local (p. ej. una URL de producción) siempre gana.
 */
export const SERVER_URL =
  env.EXPO_PUBLIC_SERVER_URL && !isLoopbackUrl(env.EXPO_PUBLIC_SERVER_URL)
    ? env.EXPO_PUBLIC_SERVER_URL
    : derivedServerUrl ?? env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:4000';
