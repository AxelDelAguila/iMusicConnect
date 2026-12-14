-- Solicitudes de contratación de artistas.
-- Las crea el server Express (service_role) tras validar sesión, datos y que el
-- artista acepta contrataciones; por eso no hay política de INSERT para clientes.
-- Las leen los gestores del artista (owner/admin) y quien la envió.
-- Solo los gestores pueden cambiar el estado (pendiente / aceptada / rechazada).

begin;

create table if not exists public.booking_requests (
  id                uuid primary key default gen_random_uuid(),
  artist_profile_id uuid not null references public.artist_profiles(id) on delete cascade,
  requester_user_id uuid references auth.users(id) on delete set null,
  requester_name    text not null check (char_length(btrim(requester_name)) between 1 and 80),
  contact_email     text not null check (char_length(contact_email) between 3 and 120),
  event_date        timestamptz not null,
  budget            numeric(12, 2) not null check (budget >= 0),
  message           text not null check (char_length(btrim(message)) between 1 and 1000),
  status            text not null default 'pending'
                      check (status in ('pending', 'accepted', 'declined')),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists booking_requests_artist_idx
  on public.booking_requests (artist_profile_id, created_at desc);
create index if not exists booking_requests_requester_idx
  on public.booking_requests (requester_user_id);

-- updated_at automático al cambiar el estado
create or replace function public.booking_requests_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists booking_requests_touch on public.booking_requests;
create trigger booking_requests_touch
  before update on public.booking_requests
  for each row execute function public.booking_requests_touch();

-- Permisos
alter table public.booking_requests enable row level security;

revoke all on public.booking_requests from anon, authenticated;
grant select on public.booking_requests to authenticated;
-- Del cliente solo se puede tocar el estado
grant update (status) on public.booking_requests to authenticated;

drop policy if exists booking_requests_select on public.booking_requests;
create policy booking_requests_select on public.booking_requests
  for select to authenticated
  using (
    is_artist_member(artist_profile_id, array['owner', 'admin']::member_role[])
    or requester_user_id = (select auth.uid())
  );

drop policy if exists booking_requests_update on public.booking_requests;
create policy booking_requests_update on public.booking_requests
  for update to authenticated
  using (is_artist_member(artist_profile_id, array['owner', 'admin']::member_role[]))
  with check (is_artist_member(artist_profile_id, array['owner', 'admin']::member_role[]));

commit;
