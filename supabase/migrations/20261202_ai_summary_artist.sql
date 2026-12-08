-- =============================================================
-- Overview de IA: resumen agregado de un artista.
-- Un resumen de artista agrupa las reseñas de sus últimos eventos
-- ya celebrados (ver ARTIST_SUMMARY_EVENT_LIMIT en el shared).
-- =============================================================

-- FK opcional del artista objetivo (NULL en eventos/álbumes/canciones).
alter table public.ai_review_summaries
  add column if not exists artist_id uuid references public.artist_profiles (id) on delete cascade;

-- Eventos usados como base. Permite invalidar la caché si cambia la
-- ventana de "últimos N eventos" aunque el nº de reseñas coincida.
alter table public.ai_review_summaries
  add column if not exists source_event_ids uuid[] not null default '{}';

-- Quitar los CHECK anteriores que limitaban target_type. El nombre lo
-- generó Postgres automáticamente, así que los localizamos por definición
-- en lugar de asumir un nombre concreto.
do $$
declare
  con record;
begin
  for con in
    select conname
    from pg_constraint
    where conrelid = 'public.ai_review_summaries'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%target_type%'
  loop
    execute format(
      'alter table public.ai_review_summaries drop constraint %I',
      con.conname
    );
  end loop;
end $$;

-- Permitir target_type = 'artist'.
alter table public.ai_review_summaries
  add constraint ai_review_summaries_target_type_check
  check (target_type in ('event', 'album', 'track', 'artist'));

-- Exactamente una FK informada, según el tipo.
alter table public.ai_review_summaries
  add constraint ai_summary_single_target check (
    (target_type = 'event' and event_id is not null and album_id is null and track_id is null and artist_id is null)
    or (target_type = 'album' and album_id is not null and event_id is null and track_id is null and artist_id is null)
    or (target_type = 'track' and track_id is not null and event_id is null and album_id is null and artist_id is null)
    or (target_type = 'artist' and artist_id is not null and event_id is null and album_id is null and track_id is null)
  );

-- Un único resumen por artista. Índice no parcial: las filas de
-- eventos/álbumes/canciones tienen artist_id NULL y en Postgres los
-- NULL no chocan entre sí. Así PostgREST puede usar on_conflict=artist_id.
create unique index if not exists ai_review_summaries_artist_unique
  on public.ai_review_summaries (artist_id);
