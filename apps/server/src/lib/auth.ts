/**
 * Autenticación de peticiones del cliente móvil.
 *
 * La app envía el JWT de su sesión Supabase en "Authorization: Bearer <token>"
 * y aquí lo validamos contra el endpoint /auth/v1/user de Supabase Auth
 * (devuelve 401 si el token no es válido). Sin dependencias nuevas.
 */
import type { Request } from 'express';

const SUPABASE_URL = process.env.SUPABASE_URL ?? '';
const ANON_KEY = process.env.SUPABASE_ANON_KEY ?? '';

export interface AuthUser {
  id: string;
}

export async function getAuthUser(req: Request): Promise<AuthUser | null> {
  const header = req.headers.authorization ?? '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) return null;

  const response = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: ANON_KEY || (process.env.SUPABASE_SERVICE_ROLE_KEY ?? ''),
    },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) return null;

  const user = (await response.json()) as { id?: string };
  return user?.id ? { id: user.id } : null;
}
