-- Añade búsqueda por texto (nombre del artista / título del evento) a nearby_map_points.
-- Igual que en la migración anterior hay que borrar la firma anterior: si conviven
-- varias firmas, PostgREST no sabe cuál llamar y devuelve un error de ambigüedad.

drop function if exists public.nearby_map_points(double precision, double precision, double precision, text);

create or replace function public.nearby_map_points(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 25,
  p_artist_type text default null,  -- 'solo', 'band' o null (todos)
  p_query text default null         -- texto a buscar; null o vacío = sin filtro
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
  distance_km double precision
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
  -- El texto del usuario se busca literal: se escapan \, % y _ antes de usarlo en ILIKE.
  search as (
    select case
      when p_query is null or btrim(p_query) = '' then null
      else '%' || replace(replace(replace(btrim(p_query), '\', '\\'), '%', '\%'), '_', '\_') || '%'
    end as pattern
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
      st_distance(ap.location::geography, o.g) / 1000.0 as distance_km
    from public.artist_profiles ap
    cross join origin o
    cross join radius r
    cross join search s
    where ap.location is not null
      and st_dwithin(ap.location::geography, o.g, r.meters)
      and (p_artist_type is null or ap.type::text = p_artist_type)
      and (s.pattern is null or ap.name ilike s.pattern escape '\')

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
      st_distance(l.loc, o.g) / 1000.0
    from public.events e
    left join public.venues v on v.id = e.venue_id
    left join public.artist_profiles host on host.id = e.artist_profile_id
    cross join origin o
    cross join radius r
    cross join search s
    cross join lateral (
      select coalesce(e.location::geography, v.location::geography) as loc
    ) l
    where e.status = 'scheduled'
      and e.starts_at >= now()
      and l.loc is not null
      and st_dwithin(l.loc, o.g, r.meters)
      and (p_artist_type is null or host.type::text = p_artist_type)
      and (s.pattern is null or e.title ilike s.pattern escape '\')
  ) t
  order by t.distance_km;
$$;

grant execute on function public.nearby_map_points(double precision, double precision, double precision, text, text)
  to anon, authenticated;
