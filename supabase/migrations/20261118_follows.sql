-- =============================================================
-- Follows: user -> user | artist_profile | venue
-- Contadores: followers_count (users, artist_profiles, venues)
--             following_count (users)
-- =============================================================

-- -------------------------------------------------------------
-- 1. Arreglar user_follows
-- -------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.user_follows'::regclass and contype = 'f'
  ) then
    alter table public.user_follows
      add constraint user_follows_follower_id_fkey
        foreign key (follower_id) references public.users(id) on delete cascade,
      add constraint user_follows_followed_id_fkey
        foreign key (followed_id) references public.users(id) on delete cascade;
  end if;
end $$;

alter table public.user_follows
  alter column created_at set default now(),
  alter column created_at set not null,
  drop constraint if exists no_self_follow,
  add constraint user_follows_no_self check (follower_id <> followed_id);
create index if not exists user_follows_followed_idx on public.user_follows (followed_id, created_at desc);
create index if not exists user_follows_follower_idx on public.user_follows (follower_id, created_at desc);

drop policy if exists "Users can follow others"      on public.user_follows;
drop policy if exists "Users can unfollow others"    on public.user_follows;
drop policy if exists "Users can view their follows" on public.user_follows;

create policy user_follows_select_public on public.user_follows
  for select to anon, authenticated using (true);

create policy user_follows_insert_own on public.user_follows
  for insert to authenticated
  with check (
    follower_id = (select auth.uid())
    and exists (select 1 from public.users u where u.id = followed_id and u.deleted_at is null)
  );

create policy user_follows_delete_own on public.user_follows
  for delete to authenticated using (follower_id = (select auth.uid()));

-- -------------------------------------------------------------
-- 2. artist_follows y venue_follows
-- -------------------------------------------------------------
create table if not exists public.artist_follows (
  follower_id       uuid not null references public.users(id)           on delete cascade,
  artist_profile_id uuid not null references public.artist_profiles(id) on delete cascade,
  created_at        timestamptz not null default now(),
  primary key (follower_id, artist_profile_id)
);
create index if not exists artist_follows_artist_idx   on public.artist_follows (artist_profile_id, created_at desc);
create index if not exists artist_follows_follower_idx on public.artist_follows (follower_id, created_at desc);

create table if not exists public.venue_follows (
  follower_id uuid not null references public.users(id)  on delete cascade,
  venue_id    uuid not null references public.venues(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (follower_id, venue_id)
);
create index if not exists venue_follows_venue_idx    on public.venue_follows (venue_id, created_at desc);
create index if not exists venue_follows_follower_idx on public.venue_follows (follower_id, created_at desc);

alter table public.artist_follows enable row level security;
alter table public.venue_follows  enable row level security;

-- Los miembros no pueden seguir a su propio artista/sala (mismo criterio que reviews)
create policy artist_follows_select_public on public.artist_follows
  for select to anon, authenticated using (true);
create policy artist_follows_insert_own on public.artist_follows
  for insert to authenticated
  with check (
    follower_id = (select auth.uid())
    and not is_artist_member(artist_profile_id, array['owner','admin','member']::member_role[])
  );
create policy artist_follows_delete_own on public.artist_follows
  for delete to authenticated using (follower_id = (select auth.uid()));

create policy venue_follows_select_public on public.venue_follows
  for select to anon, authenticated using (true);
create policy venue_follows_insert_own on public.venue_follows
  for insert to authenticated
  with check (
    follower_id = (select auth.uid())
    and not is_venue_member(venue_id, array['owner','admin','member']::member_role[])
  );
create policy venue_follows_delete_own on public.venue_follows
  for delete to authenticated using (follower_id = (select auth.uid()));

-- -------------------------------------------------------------
-- 3. Contadores + backfill
-- -------------------------------------------------------------
alter table public.users
  add column if not exists followers_count integer not null default 0 check (followers_count >= 0),
  add column if not exists following_count integer not null default 0 check (following_count >= 0);

alter table public.artist_profiles
  add column if not exists followers_count integer not null default 0 check (followers_count >= 0);

alter table public.venues
  add column if not exists followers_count integer not null default 0 check (followers_count >= 0);

update public.users u set
  followers_count = (select count(*) from public.user_follows f where f.followed_id = u.id),
  following_count = (select count(*) from public.user_follows   f where f.follower_id = u.id)
                  + (select count(*) from public.artist_follows f where f.follower_id = u.id)
                  + (select count(*) from public.venue_follows  f where f.follower_id = u.id);

update public.artist_profiles a set
  followers_count = (select count(*) from public.artist_follows f where f.artist_profile_id = a.id);

update public.venues v set
  followers_count = (select count(*) from public.venue_follows f where f.venue_id = v.id);

-- -------------------------------------------------------------
-- 4. Trigger genérico de contadores (una función para las 3 tablas)
-- -------------------------------------------------------------
create or replace function public.handle_follow_counts()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  delta     integer := case when tg_op = 'INSERT' then 1 else -1 end;
  rec       record  := case when tg_op = 'INSERT' then new else old end;
begin
  update public.users set following_count = following_count + delta where id = rec.follower_id;

  case tg_table_name
    when 'user_follows' then
      update public.users set followers_count = followers_count + delta where id = rec.followed_id;
    when 'artist_follows' then
      update public.artist_profiles set followers_count = followers_count + delta where id = rec.artist_profile_id;
    when 'venue_follows' then
      update public.venues set followers_count = followers_count + delta where id = rec.venue_id;
  end case;

  return null;
end;
$$;

create trigger user_follows_counts   after insert or delete on public.user_follows
  for each row execute function public.handle_follow_counts();
create trigger artist_follows_counts after insert or delete on public.artist_follows
  for each row execute function public.handle_follow_counts();
create trigger venue_follows_counts  after insert or delete on public.venue_follows
  for each row execute function public.handle_follow_counts();

-- -------------------------------------------------------------
-- 5. Proteger contadores de ediciones del cliente
--    (revoke por columna no basta: Supabase da UPDATE a nivel de tabla)
-- -------------------------------------------------------------
create or replace function public.protect_follow_counts()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated') then
    new.followers_count := old.followers_count;
    if tg_table_name = 'users' then
      new.following_count := old.following_count;
    end if;
  end if;
  return new;
end;
$$;

create trigger users_protect_counts           before update on public.users
  for each row execute function public.protect_follow_counts();
create trigger artist_profiles_protect_counts before update on public.artist_profiles
  for each row execute function public.protect_follow_counts();
create trigger venues_protect_counts          before update on public.venues
  for each row execute function public.protect_follow_counts();

-- -------------------------------------------------------------
-- 6. Soft delete de usuario -> borrar sus follows
-- -------------------------------------------------------------
create or replace function public.handle_user_soft_delete()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.user_follows   where follower_id = new.id or followed_id = new.id;
  delete from public.artist_follows where follower_id = new.id;
  delete from public.venue_follows  where follower_id = new.id;
  return null;
end;
$$;

create trigger users_soft_delete_follows
  after update of deleted_at on public.users
  for each row
  when (old.deleted_at is null and new.deleted_at is not null)
  execute function public.handle_user_soft_delete();

-- -------------------------------------------------------------
-- 7. Vista unificada de "seguidos"
-- -------------------------------------------------------------
create or replace view public.user_following
with (security_invoker = true) as
  select f.follower_id, 'user'::text as target_type, u.id as target_id,
         coalesce(u.display_name, u.username)::text as name, u.username::text as handle,
         u.avatar_url, f.created_at
  from public.user_follows f
  join public.users u on u.id = f.followed_id
union all
  select f.follower_id, 'artist', a.id, a.name, a.slug, a.avatar_url, f.created_at
  from public.artist_follows f
  join public.artist_profiles a on a.id = f.artist_profile_id
union all
  select f.follower_id, 'venue', v.id, v.name, v.slug, v.avatar_url::text, f.created_at
  from public.venue_follows f
  join public.venues v on v.id = f.venue_id;
