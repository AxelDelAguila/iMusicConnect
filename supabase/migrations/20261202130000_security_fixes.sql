-- Arreglos de seguridad y permisos:
--   1) Permiso UPDATE de artist_profiles.genres para authenticated.
--   2) Políticas de storage de post-media y track-audio con cast seguro a uuid:
--      una ruta mal formada se deniega en vez de dar error de cast.
-- Idempotente: se puede volver a ejecutar.

begin;

-- ---------------------------------------------------------------------------
-- 1. artist_profiles usa permisos UPDATE por columna para authenticated
--    (is_verified ya queda fuera). Faltaba genres: «Editar géneros» hace un
--    UPDATE directo y fallaba con permission denied. RLS sigue limitando a owner/admin.
-- ---------------------------------------------------------------------------
grant update (genres) on public.artist_profiles to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Cast seguro: null si el texto no es un uuid (también la crea edit_profile;
--    es la misma definición, da igual cuál se aplique antes)
-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- 3. post-media: misma lógica que antes ({artistId|venueId}/{fichero}),
--    artista: owner/admin/member · sala: owner/admin
-- ---------------------------------------------------------------------------
drop policy if exists post_media_insert on storage.objects;
create policy post_media_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'post-media'
    and (
      public.is_artist_member(public.safe_uuid((storage.foldername(name))[1]),
        array['owner', 'admin', 'member']::public.member_role[])
      or public.is_venue_member(public.safe_uuid((storage.foldername(name))[1]),
        array['owner', 'admin']::public.member_role[])
    )
  );

drop policy if exists post_media_delete on storage.objects;
create policy post_media_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'post-media'
    and (
      public.is_artist_member(public.safe_uuid((storage.foldername(name))[1]),
        array['owner', 'admin', 'member']::public.member_role[])
      or public.is_venue_member(public.safe_uuid((storage.foldername(name))[1]),
        array['owner', 'admin']::public.member_role[])
    )
  );

-- ---------------------------------------------------------------------------
-- 4. track-audio: misma lógica que antes ({artistId}/{fichero}), owner/admin
-- ---------------------------------------------------------------------------
drop policy if exists track_audio_insert on storage.objects;
create policy track_audio_insert on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'track-audio'
    and public.is_artist_member(public.safe_uuid((storage.foldername(name))[1]),
      array['owner', 'admin']::public.member_role[])
  );

drop policy if exists track_audio_delete on storage.objects;
create policy track_audio_delete on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'track-audio'
    and public.is_artist_member(public.safe_uuid((storage.foldername(name))[1]),
      array['owner', 'admin']::public.member_role[])
  );

drop policy if exists track_audio_select on storage.objects;
create policy track_audio_select on storage.objects
  for select to authenticated
  using (
    bucket_id = 'track-audio'
    and public.is_artist_member(public.safe_uuid((storage.foldername(name))[1]),
      array['owner', 'admin']::public.member_role[])
  );

commit;
