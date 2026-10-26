-- =============================================================
-- Overview de IA: resúmenes de reseñas generados por IA
-- PA 1001: guardar resumen + nº de reseñas en que se basa
-- PA 1008: caché (generated_at + review_count) para decidir regeneración
-- Diseño polimórfico: sirve para eventos, álbums y tracks (y para
-- "artist" a futuro, igual que reviews en el shared package)
-- =============================================================

create type public.ai_summary_status as enum ('ready', 'failed');

create table if not exists public.ai_review_summaries (
  id uuid primary key default gen_random_uuid(),

  -- Objetivo del resumen, espejo del modelo polimórfico de "reviews".
  -- Solo una de las tres FK debe estar Informada; lo garantiza el CHECK de abajo.
  target_type text not null check (target_type in ('event', 'album', 'track')),
  event_id uuid references public.events (id) on delete cascade,
  album_id uuid references public.albums (id) on delete cascade,
  track_id uuid references public.tracks (id) on delete cascade,
  constraint ai_summary_single_target check (
    (target_type = 'event' and event_id is not null and album_id is null and track_id is null)
    or (target_type = 'album' and album_id is not null and event_id is null and track_id is null)
    or (target_type = 'track' and track_id is not null and event_id is null and album_id is null)
  ),
  constraint ai_summary_target_unique unique (event_id, album_id, track_id),

  -- Contenido generado
  summary text not null,
  highlights jsonb not null default '[]'::jsonb,  -- array de strings
  areas_for_improvement jsonb not null default '[]'::jsonb,

  -- PA 1008: metadatos de caché / trazabilidad
  review_count int not null check (review_count >= 0),  -- reseñas en que se basó
  generated_at timestamptz not null default now(),
  status ai_summary_status not null default 'ready',

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Habilitar RLS al estilo de las demás tablas
alter table public.ai_review_summaries enable row level security;

-- Solo la lectura necesita el cliente móvil; la ESCRITURA la hará
-- el server Express con service role, que ignora RLS por diseño.
create policy "ai_review_summaries_select_all"
  on public.ai_review_summaries
  for select
  using (true);

-- Nota PA 1008: la decisión de regenerar se calcula EN EL SERVIDOR con los
-- mismos datos que alimentan el prompt (reseñas válidas + updated_at de cada
-- una vs. generated_at del resumen guardado). Lo hacemos así para que el
-- conteo coincida siempre con el filtro de moderación (PA 1010).
