-- Géneros musicales como etiquetas (text[]) en artistas y eventos, y filtro por género
-- en nearby_map_points. Se guardan tags propios en cada entidad (no se heredan del cartel).
-- Como en migraciones anteriores hay que borrar la firma anterior de cada RPC:
-- si conviven dos firmas, PostgREST da un error de ambigüedad.

begin;

-- 1) Columnas y validación: solo géneros conocidos, hasta 8 por entidad.
alter table public.artist_profiles add column if not exists genres text[] not null default '{}';
alter table public.artist_profiles drop constraint if exists artist_profiles_genres_valid;
alter table public.artist_profiles add constraint artist_profiles_genres_valid
  check (
    genres <@ array['rock','pop','indie','electronica','hip-hop','reggaeton','flamenco','jazz',
                    'soul','funk','metal','punk','folk','clasica','rnb','country']::text[]
    and cardinality(genres) <= 8
  );

alter table public.events add column if not exists genres text[] not null default '{}';
alter table public.events drop constraint if exists events_genres_valid;
alter table public.events add constraint events_genres_valid
  check (
    genres <@ array['rock','pop','indie','electronica','hip-hop','reggaeton','flamenco','jazz',
                    'soul','funk','metal','punk','folk','clasica','rnb','country']::text[]
    and cardinality(genres) <= 8
  );

-- 2) create_event: mismo cuerpo, con el parámetro p_genres añadido.
drop function if exists public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric
);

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
  v_event_id uuid;
  v_venue    record;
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
    select name, address, location into v_venue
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
    coalesce(v_venue.name, nullif(trim(p_venue_name), '')),
    coalesce(v_venue.address, nullif(trim(p_address), '')),
    v_venue.location,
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

revoke all on function public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric, text[]
) from public, anon;
grant execute on function public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric, text[]
) to authenticated, service_role;

-- 3) nearby_map_points: firma de 6 parámetros, columna genres en el resultado y filtro OR.
drop function if exists public.nearby_map_points(double precision, double precision, double precision, text, text);

create or replace function public.nearby_map_points(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 25,
  p_artist_type text default null,   -- 'solo', 'band' o null (todos)
  p_query text default null,         -- texto a buscar; null o vacío = sin filtro
  p_genres text[] default null       -- cualquiera de estos géneros; null/vacío = sin filtro
)
returns table (
  id uuid,
  kind text,
  name text,
  artist_type text,
  city text,
  venue text,
  starts_at timestamptz,
  latitude double precision,
  longitude double precision,
  distance_km double precision,
  genres text[]
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  with origin as (
    select st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography as g
  ),
  radius as (
    select least(greatest(p_radius_km, 0), 200) * 1000 as meters
  ),
  search as (
    select case
      when p_query is null or btrim(p_query) = '' then null
      else '%' || replace(replace(replace(btrim(p_query), '\', '\\'), '%', '\%'), '_', '\_') || '%'
    end as pattern
  ),
  selected_genres as (
    select case
      when p_genres is null or cardinality(p_genres) = 0 then null
      else p_genres
    end as list
  )
  select t.*
  from (
    select
      ap.id,
      'artist'::text as kind,
      ap.name::text as name,
      ap.type::text as artist_type,
      ap.city::text as city,
      null::text as venue,
      null::timestamptz as starts_at,
      st_y(ap.location::geometry) as latitude,
      st_x(ap.location::geometry) as longitude,
      st_distance(ap.location::geography, o.g) / 1000.0 as distance_km,
      coalesce(ap.genres, '{}'::text[]) as genres
    from public.artist_profiles ap
    cross join origin o
    cross join radius r
    cross join search s
    cross join selected_genres g
    where ap.location is not null
      and st_dwithin(ap.location::geography, o.g, r.meters)
      and (p_artist_type is null or ap.type::text = p_artist_type)
      and (s.pattern is null or ap.name ilike s.pattern escape '\')
      and (g.list is null or coalesce(ap.genres, '{}'::text[]) && g.list)

    union all

    select
      e.id,
      'event'::text,
      e.title::text,
      host.type::text,
      v.city::text,
      coalesce(e.venue_name, v.name)::text,
      e.starts_at,
      st_y(l.loc::geometry),
      st_x(l.loc::geometry),
      st_distance(l.loc, o.g) / 1000.0,
      coalesce(e.genres, '{}'::text[])
    from public.events e
    left join public.venues v on v.id = e.venue_id
    left join public.artist_profiles host on host.id = e.artist_profile_id
    cross join origin o
    cross join radius r
    cross join search s
    cross join selected_genres g
    cross join lateral (
      select coalesce(e.location::geography, v.location::geography) as loc
    ) l
    where e.status = 'scheduled'
      and e.starts_at >= now()
      and l.loc is not null
      and st_dwithin(l.loc, o.g, r.meters)
      and (p_artist_type is null or host.type::text = p_artist_type)
      and (s.pattern is null or e.title ilike s.pattern escape '\')
      and (g.list is null or coalesce(e.genres, '{}'::text[]) && g.list)
  ) t
  order by t.distance_km;
$$;

grant execute on function public.nearby_map_points(double precision, double precision, double precision, text, text, text[])
  to anon, authenticated;

commit;
