-- UT Iniciar sesión, PA "No existe ninguna cuenta":
-- al fallar el login, la app necesita saber si el correo tiene cuenta para mostrar
-- "No hay ninguna cuenta con este correo" (en vez de "La contraseña no es correcta").
--
-- Los correos están en auth.users, que la app no puede leer. Esta función responde solo
-- true / false para un correo concreto, sin devolver ningún otro dato.
-- Nota de privacidad: permite comprobar si un correo está registrado (lo pide el PA).

create or replace function public.email_has_account(p_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from auth.users where lower(email) = lower(trim(p_email))
  );
$$;

revoke all on function public.email_has_account(text) from public;
grant execute on function public.email_has_account(text) to anon, authenticated;