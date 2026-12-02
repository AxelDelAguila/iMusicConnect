-- Editar perfil (usuario, artista, sala): límites, username inmutable,
-- RLS de UPDATE y bucket de avatares. Idempotente: se puede volver a ejecutar.

begin;

-- ---------------------------------------------------------------------------
-- 1. Checks de longitud (se crean NOT VALID y se validan al final si los datos
--    actuales los cumplen). Los antiguos de bio (<= 2000) se sustituyen.
--    artist_profiles.city se queda en 100 (varchar(100)), como hasta ahora.
-- ---------------------------------------------------------------------------
alter table public.users drop constraint if exists users_display_name_len;
alter table public.users add constraint users_display_name_len
  check (display_name is null or char_length(btrim(display_name)) between 1 and 50) not valid;

alter table public.artist_profiles drop constraint if exists artist_profiles_name_len;
alter table public.artist_profiles add constraint artist_profiles_name_len
  check (char_length(btrim(name)) between 1 and 50) not valid;

alter table public.artist_profiles drop constraint if exists artist_profiles_bio_check;
alter table public.artist_profiles drop constraint if exists artist_profiles_bio_len;
alter table public.artist_profiles add constraint artist_profiles_bio_len
  check (char_length(bio) <= 160) not valid;

alter table public.venues drop constraint if exists venues_name_len;
alter table public.venues add constraint venues_name_len
  check (char_length(btrim(name)) between 1 and 50) not valid;

alter table public.venues drop constraint if exists venues_bio_check;
alter table public.venues drop constraint if exists venues_bio_len;
alter table public.venues add constraint venues_bio_len
  check (char_length(bio) <= 160) not valid;

alter table public.venues drop constraint if exists venues_city_len;
alter table public.venues add constraint venues_city_len
  check (char_length(city) <= 80) not valid;

-- Valida cada check; si hay filas que lo incumplen, avisa (WARNING) y lo deja
-- NOT VALID (sigue aplicándose a escrituras nuevas) en vez de abortar.
do $$
declare
  r record;
begin
  for r in
    select * from (values
      ('users',           'users_display_name_len'),
      ('artist_profiles', 'artist_profiles_name_len'),
      ('artist_profiles', 'artist_profiles_bio_len'),
      ('venues',          'venues_name_len'),
      ('venues',          'venues_bio_len'),
      ('venues',          'venues_city_len')
    ) as v(tbl, con)
  loop
    begin
      execute format('alter table public.%I validate constraint %I', r.tbl, r.con);
    exception when check_violation then
      raise warning 'Constraint %.% sin validar: hay filas que lo incumplen', r.tbl, r.con;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 2. username inmutable (también para service_role: para cambiarlo a mano hay
--    que desactivar el trigger). El alta no se ve afectada: es un INSERT.
-- ---------------------------------------------------------------------------
create or replace function public.prevent_username_change()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.username is distinct from old.username then
    raise exception 'El nombre de usuario no se puede cambiar'
      using errcode = 'P0001', hint = 'username es inmutable';
  end if;
  return new;
end;
$$;

drop trigger if exists users_lock_username on public.users;
create trigger users_lock_username
  before update of username on public.users
  for each row execute function public.prevent_username_change();

-- ---------------------------------------------------------------------------
-- 3. RLS de UPDATE en users: solo el propio usuario y si no está borrado.
--    (artist_profiles y venues ya tienen owner/admin: no se tocan.)
-- ---------------------------------------------------------------------------
drop policy if exists users_update_own on public.users;
create policy users_update_own on public.users
  for update to authenticated
  using ((select auth.uid()) = id and deleted_at is null)
  with check ((select auth.uid()) = id and deleted_at is null);

-- ---------------------------------------------------------------------------
-- 4. Helpers de storage
-- ---------------------------------------------------------------------------
-- Cast seguro: devuelve null si el texto no es un uuid (sin error de cast).
create or replace function public.safe_uuid(p text)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when p ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      then p::uuid
  end;
$$;

-- ¿Puede el usuario actual escribir en esta ruta del bucket avatars?
-- Ruta: {user|artist|venue}/{id}/{fichero}
create or replace function public.can_manage_avatar(p_name text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    array_length(storage.foldername(p_name), 1) = 2
    and case (storage.foldername(p_name))[1]
      when 'user' then
        (storage.foldername(p_name))[2] = (select auth.uid())::text
      when 'artist' then
        public.is_artist_member(
          public.safe_uuid((storage.foldername(p_name))[2]),
          array['owner', 'admin']::public.member_role[])
      when 'venue' then
        public.is_venue_member(
          public.safe_uuid((storage.foldername(p_name))[2]),
          array['owner', 'admin']::public.member_role[])
      else false
    end,
    false);
$$;

-- ---------------------------------------------------------------------------
-- 5. Bucket avatars: público, 5 MB, JPG/PNG/WEBP
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------------
-- 6. Políticas de storage.objects para avatars
--    SELECT abierto en el bucket (es público; el SDK lo necesita para upsert/remove).
-- ---------------------------------------------------------------------------
drop policy if exists avatars_select on storage.objects;
create policy avatars_select on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars');

drop policy if exists avatars_insert on storage.objects;
create policy avatars_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and public.can_manage_avatar(name));

drop policy if exists avatars_update on storage.objects;
create policy avatars_update on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and public.can_manage_avatar(name))
  with check (bucket_id = 'avatars' and public.can_manage_avatar(name));

drop policy if exists avatars_delete on storage.objects;
create policy avatars_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and public.can_manage_avatar(name));

commit;
