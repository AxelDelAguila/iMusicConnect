-- UT 959 (Usuario crea un evento): precio obligatorio del evento.
-- Puede ser 0 (gratis) y llevar céntimos. Los eventos ya creados quedan sin precio (null).

begin;

-- 1) Columna nueva en events (en euros, con 2 decimales; nunca negativa)
alter table public.events
  add column if not exists price numeric(8,2)
  constraint events_price_not_negative check (price >= 0);

-- 2) create_event recibe un parámetro nuevo (p_price). Como cambia la lista de parámetros,
--    hay que borrar la versión anterior; si no, quedarían dos funciones create_event.
drop function if exists public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[]
);

-- Igual que la función de Héctor, con el precio añadido (marcado con "Precio").
-- Pendiente (se arreglará más adelante): con dirección escrita a mano, sin sala registrada,
-- falla con 'record "v_venue" is not assigned yet'. Por ahora solo funciona con salas registradas.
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
  p_price numeric default null -- Precio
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

  -- Validaciones de negocio: P0001 → el cliente muestra el mensaje tal cual
  if p_starts_at <= now() then
    raise exception 'La fecha de inicio debe ser futura';
  end if;

  if p_ends_at is not null and p_ends_at <= p_starts_at then
    raise exception 'El fin debe ser posterior al inicio';
  end if;

  if cardinality(p_extra_artist_ids) > 20 then
    raise exception 'Máximo 20 artistas adicionales';
  end if;

  -- Precio: obligatorio, puede ser 0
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
    starts_at, ends_at, ticket_url, price
  )
  values (
    p_artist_id, p_venue_id, trim(p_title), nullif(trim(p_description), ''),
    coalesce(v_venue.name, nullif(trim(p_venue_name), '')),
    coalesce(v_venue.address, nullif(trim(p_address), '')),
    v_venue.location,
    p_starts_at, p_ends_at, nullif(trim(p_ticket_url), ''), round(p_price, 2)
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

-- Al recrear la función se pierden sus permisos: solo usuarios con sesión pueden llamarla
revoke all on function public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric
) from public, anon;
grant execute on function public.create_event(
  character varying, timestamp with time zone, uuid, uuid, text,
  timestamp with time zone, character varying, character varying, text, uuid[], numeric
) to authenticated, service_role;

commit;