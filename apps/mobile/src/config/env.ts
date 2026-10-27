import { z } from 'zod';

// Acceso estático a process.env: Expo solo inlinea EXPO_PUBLIC_* escritos literalmente.
const envSchema = z.object({
  EXPO_PUBLIC_SUPABASE_URL: z.string().url(),
  EXPO_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  // URL del server Express (Overview de IA). Opcional: si falta, usamos
  // localhost:4000 para desarrollo local.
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

/** URL base del server Express */
export const SERVER_URL =
  env.EXPO_PUBLIC_SERVER_URL ?? 'http://localhost:4000';
