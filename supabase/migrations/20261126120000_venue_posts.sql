-- UT "Sala crea una publicación": una publicación puede ser de un artista o de una sala.
-- Las reglas de los artistas no cambian; a cada una se le añade la parte de las salas.
-- Pueden publicar por una sala sus gestores (rol owner o admin), igual que para crear eventos.

begin;

-- 1) Columna para la sala autora
alter table public.posts
  add column if not exists venue_id uuid references public.venues(id) on delete cascade;

create index if not exists posts_venue_id_idx on public.posts (venue_id);

-- 2) El artista deja de ser obligatorio, pero cada publicación tiene exactamente un autor:
--    un artista o una sala (nunca los dos, nunca ninguno)
alter table public.posts alter column artist_profile_id drop not null;

alter table public.posts drop constraint if exists posts_one_author;
alter table public.posts add constraint posts_one_author
  check (num_nonnulls(artist_profile_id, venue_id) = 1);

-- 3) Permisos de posts (se cambian con "alter policy": mismo nombre y mismos roles que antes)

-- Crear: miembro del artista (como antes) o gestor de la sala
alter policy posts_insert on public.posts
  with check (
    (author_user_id = (select auth.uid()))
    and (
      is_artist_member(artist_profile_id, array['owner', 'admin', 'member']::member_role[])
      or is_venue_member(venue_id, array['owner', 'admin']::member_role[])
    )
  );

-- Editar y borrar: igual que antes para artistas; en una sala, sus gestores
alter policy posts_update on public.posts
  using (
    ((author_user_id = (select auth.uid()))
      and is_artist_member(artist_profile_id, array['owner', 'admin', 'member']::member_role[]))
    or is_artist_member(artist_profile_id, array['owner', 'admin']::member_role[])
    or is_venue_member(venue_id, array['owner', 'admin']::member_role[])
  );

alter policy posts_delete on public.posts
  using (
    ((author_user_id = (select auth.uid()))
      and is_artist_member(artist_profile_id, array['owner', 'admin', 'member']::member_role[]))
    or is_artist_member(artist_profile_id, array['owner', 'admin']::member_role[])
    or is_venue_member(venue_id, array['owner', 'admin']::member_role[])
  );

-- 4) Imágenes (bucket post-media): la carpeta es el id del artista o, ahora, el de la sala
alter policy post_media_insert on storage.objects
  with check (
    (bucket_id = 'post-media')
    and (
      is_artist_member(((storage.foldername(name))[1])::uuid, array['owner', 'admin', 'member']::member_role[])
      or is_venue_member(((storage.foldername(name))[1])::uuid, array['owner', 'admin']::member_role[])
    )
  );

alter policy post_media_delete on storage.objects
  using (
    (bucket_id = 'post-media')
    and (
      is_artist_member(((storage.foldername(name))[1])::uuid, array['owner', 'admin', 'member']::member_role[])
      or is_venue_member(((storage.foldername(name))[1])::uuid, array['owner', 'admin']::member_role[])
    )
  );

commit;
