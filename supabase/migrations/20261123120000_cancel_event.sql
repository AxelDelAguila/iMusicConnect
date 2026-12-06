-- Cancelar un evento programado: solo el organizador (owner/admin del artista o de la sala).
-- security definer: la RPC comprueba el permiso ella misma, igual que can_manage_event(),
-- para no depender de que exista una política RLS de UPDATE sobre events.

begin;

create or replace function public.cancel_event(p_event_id uuid)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_event   public.events%rowtype;
  v_allowed boolean;
begin
  if auth.uid() is null then
    raise exception 'No autenticado' using errcode = '42501';
  end if;

  select * into v_event from public.events where id = p_event_id;
  if not found then
    raise exception 'El evento no existe';
  end if;

  if v_event.status <> 'scheduled' then
    raise exception 'El evento ya no está programado';
  end if;

  -- Mismo criterio que el cliente (get-my-organizers): rol owner/admin en el artista
  -- o la sala que organiza el evento. to_jsonb admite que la FK se llame
  -- artist_profile_id o artist_id en band_members.
  select exists (
    select 1
    from public.band_members m
    where m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
      and m.left_at is null
      and coalesce(to_jsonb(m) ->> 'artist_profile_id', to_jsonb(m) ->> 'artist_id')::uuid
          = v_event.artist_profile_id
  ) or exists (
    select 1
    from public.venue_members m
    where m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
      and (to_jsonb(m) ->> 'venue_id')::uuid = v_event.venue_id
  ) into v_allowed;

  if not coalesce(v_allowed, false) then
    raise exception 'No tienes permiso para cancelar este evento';
  end if;

  update public.events
     set status = 'cancelled'
   where id = p_event_id;
end;
$function$;

-- Al recrear la función se pierden sus permisos: solo usuarios con sesión pueden llamarla.
revoke all on function public.cancel_event(uuid) from public, anon;
grant execute on function public.cancel_event(uuid) to authenticated, service_role;

commit;
