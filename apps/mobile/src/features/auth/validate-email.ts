import { z } from 'zod';

const emailSchema = z.string().email();

// ¿Tiene el correo un formato válido? (algo@dominio.ext). "laura.v@gmail" no lo tiene.
// No detecta erratas con formato válido (p. ej. "laura@gmial.com"): esas las responde Supabase.
export function isValidEmail(email: string): boolean {
  return emailSchema.safeParse(email.trim()).success;
}