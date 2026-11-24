-- Crear evento con dirección escrita a mano (sin sala registrada).
-- La versión anterior leía v_venue.name aunque no se hubiera elegido sala y fallaba con
-- 'record "v_venue" is not assigned yet'. Ahora los datos de la sala van en variables simples,
-- que valen null si no hay sala. Misma firma y mismo comportamiento en lo demás.

begin;

create or replace function public.create_event(
  p_title character varying,
  p_starts_at timestamp with time zone,
  p_artist_id uuid default null,
  p_venue_id uuid default null,
  p_description text default null,
  p_ends_at timestamp with time zone default null,
  p_venue_name character varying default null,
  p_address character varying default null,
  p_ticket_url text default null,
  p_extra_artist_ids uuid[] default '{}',
  p_price numeric default null,
  p_genres text[] default '{}'
)
  returns uuid
  language plpgsql
  set search_path to ''
as $function$
declare
  v_event_id      uuid;
  v_venue_name    public.venues.name%type;
  v_venue_address public.venues.address%type;
  v_venue_location public.venues.location%type;
begin
  if auth.uid() is null then
    raise exception 'No autenticado' using errcode = '42501';
  end if;

  if p_starts_at <= now() then
    raise exception 'La fecha de inicio debe ser futura';
  end if;

  if p_ends_at is not null and p_ends_at <= p_starts_at then
    raise exception 'El fin debe ser posterior al inicio';
  end if;

  if cardinality(p_extra_artist_ids) > 20 then
    raise exception 'Máximo 20 artistas adicionales';
  end if;

  if p_price is null then
    raise exception 'Tiene que elegir un precio';
  end if;

  if p_price < 0 then
    raise exception 'El precio no puede ser negativo';
  end if;

  if p_venue_id is not null then
    select name, address, location into v_venue_name, v_venue_address, v_venue_location
    from public.venues where id = p_venue_id;

    if not found then
      raise exception 'La sala no existe';
    end if;
  end if;

  insert into public.events (
    artist_profile_id, venue_id, title, description,
    venue_name, address, location,
    starts_at, ends_at, ticket_url, price, genres
  )
  values (
    p_artist_id, p_venue_id, trim(p_title), nullif(trim(p_description), ''),
    coalesce(v_venue_name, nullif(trim(p_venue_name), '')),
    coalesce(v_venue_address, nullif(trim(p_address), '')),
    v_venue_location,
    p_starts_at, p_ends_at, nullif(trim(p_ticket_url), ''), round(p_price, 2),
    coalesce(p_genres, '{}'::text[])
  )
  returning id into v_event_id;

  insert into public.event_artists (event_id, artist_profile_id, position)
  select v_event_id, a.artist_id, min(a.pos)::smallint
  from unnest(p_extra_artist_ids) with ordinality as a(artist_id, pos)
  where a.artist_id is distinct from p_artist_id
  group by a.artist_id;

  return v_event_id;
end;
$function$;

-- create or replace conserva los permisos, pero se repiten por si acaso
revoke all on function public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric, text[]
) from public, anon;
grant execute on function public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric, text[]
) to authenticated, service_role;

commit;
