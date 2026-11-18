import { supabase } from '@/lib/supabase';

export interface SignUpInput {
  username: string;
  email: string;
  password: string;
}

// Crea la cuenta en Supabase. El nombre de usuario va en los metadatos de la cuenta:
// la función handle_new_user de la base de datos lo copia a public.users.username.
// Devuelve si la sesión queda iniciada: con "Confirm email" activado en Supabase no lo está
// hasta que el usuario confirme su correo.
export async function signUp({ username, email, password }: SignUpInput): Promise<{ hasSession: boolean }> {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { username: username.trim() } },
  });
  if (error) throw error;

  // Con "Confirm email" activado, si el correo ya tiene cuenta Supabase no da error
  // (para no revelarlo): devuelve un usuario sin identidades. Lo tratamos como "ya registrado".
  if (data.user && data.user.identities?.length === 0) {
    throw { code: 'user_already_exists' };
  }

  return { hasSession: data.session !== null };
}