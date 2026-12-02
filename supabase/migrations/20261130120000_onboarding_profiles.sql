-- Onboarding: se guardan en la cuenta la ciudad, los géneros favoritos y el tipo de usuario
-- que se eligen justo después de registrarse. Si el usuario elige "Artista" se le crea además
-- un perfil de artista (artist_profiles) del que es owner (band_members), con lo que la app
-- ya le da el rol ARTISTA (puede publicar y crear eventos).
--
-- La app llama a complete_onboarding() en cuanto hay sesión: al terminar el onboarding o,
-- si hay que confirmar el correo, justo después de introducir el código.

begin;

-- 1) Datos del onboarding en public.users
alter table public.users add column if not exists user_type text;
alter table public.users add column if not exists city text;
alter table public.users add column if not exists location extensions.geography(point, 4326);
alter table public.users add column if not exists favorite_genres text[] not null default '{}';
alter table public.users add column if not exists onboarding_completed_at timestamptz;

alter table public.users drop constraint if exists users_user_type_valid;
alter table public.users add constraint users_user_type_valid
  check (user_type is null or user_type in ('listener', 'artist'));

-- Mismo catálogo que artist_profiles.genres / events.genres (20261122120000_music_genres.sql)
alter table public.users drop constraint if exists users_favorite_genres_valid;
alter table public.users add constraint users_favorite_genres_valid
  check (
    favorite_genres <@ array['rock','pop','indie','electronica','hip-hop','reggaeton','flamenco','jazz',
                             'soul','funk','metal','punk','folk','clasica','rnb','country']::text[]
    and cardinality(favorite_genres) <= 3
  );

-- 2) complete_onboarding: guarda las preferencias y, para artistas, crea su perfil.
-- security definer: el usuario solo puede tocar su propia fila (auth.uid()) y crear un perfil
-- de artista del que queda como owner, sin abrir políticas de INSERT genéricas.
-- Es idempotente: si ya es owner de un artista no crea otro (p. ej. si se reintenta).
create or replace function public.complete_onboarding(
  p_user_type text,
  p_genres text[] default '{}',
  p_city text default null,
  p_lat double precision default null,
  p_lng double precision default null
)
  returns uuid   -- id del perfil de artista (creado o ya existente); null para oyentes
  language plpgsql
  security definer
  set search_path = public, extensions
as $function$
declare
  v_user_id   uuid := auth.uid();
  v_genres    text[] := coalesce(p_genres, '{}'::text[]);
  v_city      text := nullif(btrim(p_city), '');
  v_location  geography;
  v_artist_id uuid;
  v_name      text;
  v_slug_base text;
  v_slug      text;
  v_suffix    int := 1;
begin
  if v_user_id is null then
    raise exception 'No autenticado' using errcode = '42501';
  end if;

  if p_user_type is null or p_user_type not in ('listener', 'artist') then
    raise exception 'Tipo de usuario no válido';
  end if;

  if (p_lat is null) <> (p_lng is null) then
    raise exception 'Coordenadas incompletas';
  end if;

  if p_lat is not null then
    v_location := st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography;
  end if;

  update public.users
     set user_type = p_user_type,
         city = v_city,
         location = v_location,
         favorite_genres = v_genres,
         onboarding_completed_at = now()
   where id = v_user_id
  returning coalesce(nullif(btrim(display_name), ''), username) into v_name;

  if not found then
    raise exception 'El usuario no existe';
  end if;

  if p_user_type <> 'artist' then
    return null;
  end if;

  select bm.artist_profile_id into v_artist_id
    from public.band_members bm
   where bm.user_id = v_user_id
     and bm.role = 'owner'
     and bm.left_at is null
   limit 1;

  if v_artist_id is not null then
    return v_artist_id;
  end if;

  -- slug obligatorio y único (artist_profiles_slug_check: ^[a-z0-9-]{3,100}$), como los
  -- existentes: "Lucía Vox" → "lucia-vox". Si ya existe se añade -2, -3...
  v_slug_base := translate(lower(v_name), 'áàäâéèëêíìïîóòöôúùüûñç', 'aaaaeeeeiiiioooouuuunc');
  v_slug_base := btrim(regexp_replace(v_slug_base, '[^a-z0-9]+', '-', 'g'), '-');
  if length(v_slug_base) < 3 then
    v_slug_base := btrim('artista-' || v_slug_base, '-');
  end if;
  v_slug_base := btrim(left(v_slug_base, 90), '-');
  v_slug := v_slug_base;
  while exists (select 1 from public.artist_profiles ap where ap.slug = v_slug) loop
    v_suffix := v_suffix + 1;
    v_slug := v_slug_base || '-' || v_suffix;
  end loop;

  -- Perfil de artista inicial: nombre de usuario, solista, su ciudad (solo el nombre,
  -- sin provincia ni país) y sus géneros. Lo puede completar después.
  insert into public.artist_profiles (name, slug, type, city, location, genres)
  values (
    left(v_name, 100), v_slug, 'solo',
    left(nullif(btrim(split_part(v_city, ',', 1)), ''), 100),
    v_location, v_genres
  )
  returning id into v_artist_id;

  insert into public.band_members (artist_profile_id, user_id, role)
  values (v_artist_id, v_user_id, 'owner');

  return v_artist_id;
end;
$function$;

revoke all on function public.complete_onboarding(text, text[], text, double precision, double precision)
  from public, anon;
grant execute on function public.complete_onboarding(text, text[], text, double precision, double precision)
  to authenticated, service_role;

commit;
