-- Artistas y eventos dentro de un radio, para el mapa de la app.
-- Se ejecuta con los permisos de quien llama (security invoker), así que se aplican
-- las políticas RLS existentes: anon y authenticated ya pueden leer estas tablas.
--
-- location puede ser geography o geometry (SRID 4326); el cast a geography vale para ambos.
-- Los eventos usan su propia ubicación y, si no la tienen, la de su sala (venue).

create or replace function public.nearby_map_points(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 25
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
    where ap.location is not null
      and st_dwithin(ap.location::geography, o.g, r.meters)

    union all

    select
      e.id,
      'event'::text,
      e.title::text,
      null::text,
      v.city::text,
      coalesce(e.venue_name, v.name)::text,
      e.starts_at,
      st_y(l.loc::geometry),
      st_x(l.loc::geometry),
      st_distance(l.loc, o.g) / 1000.0
    from public.events e
    left join public.venues v on v.id = e.venue_id
    cross join origin o
    cross join radius r
    cross join lateral (
      select coalesce(e.location::geography, v.location::geography) as loc
    ) l
    where e.status = 'scheduled'
      and e.starts_at >= now()
      and l.loc is not null
      and st_dwithin(l.loc, o.g, r.meters)
  ) t
  order by t.distance_km;
$$;

grant execute on function public.nearby_map_points(double precision, double precision, double precision)
  to anon, authenticated;
