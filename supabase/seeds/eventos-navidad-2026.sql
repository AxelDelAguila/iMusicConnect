-- 12 eventos de prueba del 17 al 25 de diciembre de 2026 (Valencia).
-- Artista principal en events.artist_profile_id (event_artists es solo para invitados).
-- Salas: Cabanyal Live (…0002) y Ruzafa Club (…0001). El resto, lugares sin sala
-- (venue_id null) a menos de 5 km del Ayuntamiento. Horas en hora de Valencia; 2 h de duración.

begin;

with nuevos (artist_id, title, description, genre, venue_id, venue_name, address, lat, lng, starts_local, price) as (
  values
    -- Lucía Pérez
    ('b0000000-0000-0000-0000-000000000001'::uuid, 'Voz y madera en la Plaza de la Virgen',
     'Lucía Pérez abre la semana con un acústico al aire libre: guitarra, voz y la catedral de fondo. Trae bufanda.',
     'folk', null::uuid, 'Plaza de la Virgen', 'Plaza de la Virgen, 46001 Valencia', 39.4766, -0.3751,
     '2026-12-17 19:00', 0),
    ('b0000000-0000-0000-0000-000000000001', 'Jazz a la luz de las velas',
     'Lucía Pérez reinventa estándares del jazz en formato íntimo: mesas, velas y aforo reducido. Reserva antes de que vuele.',
     'jazz', 'f0000000-0000-0000-0000-000000000001', 'Ruzafa Club', 'Calle Sueca 20', 39.461, -0.374,
     '2026-12-19 20:00', 15),
    ('b0000000-0000-0000-0000-000000000001', 'Nochebuena pop frente al mar',
     'Un brindis con vistas al mar: Lucía Pérez canta sus temas pop y algún clásico navideño antes de la cena.',
     'pop', null, 'Playa de la Malvarrosa', 'Paseo Marítimo de la Malvarrosa, 46011 Valencia', 39.4785, -0.3240,
     '2026-12-24 18:00', 0),

    -- Los Naranjos
    ('b0000000-0000-0000-0000-000000000002', 'Cabanyal en llamas',
     'Los Naranjos estrenan temas nuevos a todo volumen. Guitarras afiladas y pogo asegurado desde el primer acorde.',
     'rock', 'f0000000-0000-0000-0000-000000000002', 'Cabanyal Live', 'Calle de la Reina 85', 39.468, -0.329,
     '2026-12-17 21:00', 0),
    ('b0000000-0000-0000-0000-000000000002', 'Tres acordes, cero villancicos',
     'Los Naranjos sacan su lado más punk para una noche corta, rápida y ruidosa. Nada de espumillón.',
     'punk', 'f0000000-0000-0000-0000-000000000002', 'Cabanyal Live', 'Calle de la Reina 85', 39.468, -0.329,
     '2026-12-19 22:00', 0),
    ('b0000000-0000-0000-0000-000000000002', 'Solsticio indie',
     'La noche más larga del año, a ritmo indie: Los Naranjos repasan sus canciones más melódicas en un set especial.',
     'indie', 'f0000000-0000-0000-0000-000000000002', 'Cabanyal Live', 'Calle de la Reina 85', 39.468, -0.329,
     '2026-12-22 21:00', 0),

    -- Niebla Norte
    ('b0000000-0000-0000-0000-000000000003', 'Rimas de medianoche',
     'Niebla Norte toma Ruzafa con su directo más crudo: barras, scratch y un público que no para de saltar.',
     'hip-hop', 'f0000000-0000-0000-0000-000000000001', 'Ruzafa Club', 'Calle Sueca 20', 39.461, -0.374,
     '2026-12-17 22:30', 0),
    ('b0000000-0000-0000-0000-000000000003', 'Groove en la plaza',
     'Niebla Norte cambia el micro por el groove: bajos gordos y vientos para bailar en plena plaza del barrio.',
     'funk', null, 'Plaza de Benimaclet', 'Plaza de Benimaclet, 46020 Valencia', 39.4860, -0.3590,
     '2026-12-20 22:00', 0),
    ('b0000000-0000-0000-0000-000000000003', 'Metal antes de Nochebuena',
     'El último desahogo antes de las cenas familiares: Niebla Norte suelta su repertorio más pesado. Tapones recomendados.',
     'metal', 'f0000000-0000-0000-0000-000000000002', 'Cabanyal Live', 'Calle de la Reina 85', 39.468, -0.329,
     '2026-12-23 22:00', 12),

    -- Pau Low
    ('b0000000-0000-0000-0000-000000000004', 'Pulso Turia',
     'Pau Low convierte el antiguo cauce en pista de baile: beats envolventes, visuales y cielo abierto.',
     'electronica', null, 'Jardín del Turia (junto al Palau de la Música)', 'Paseo de la Alameda 30, 46023 Valencia', 39.4640, -0.3610,
     '2026-12-18 21:00', 0),
    ('b0000000-0000-0000-0000-000000000004', 'Noches de terciopelo',
     'Pau Low baja las luces y sube el sentimiento: R&B suave, voces con alma y ambiente de club.',
     'rnb', 'f0000000-0000-0000-0000-000000000001', 'Ruzafa Club', 'Calle Sueca 20', 39.461, -0.374,
     '2026-12-21 21:30', 0),
    ('b0000000-0000-0000-0000-000000000004', 'Perreo de Navidad',
     'Para bajar el turrón: Pau Low pincha el reguetón más bailable de la temporada hasta que cierre la sala.',
     'reggaeton', 'f0000000-0000-0000-0000-000000000001', 'Ruzafa Club', 'Calle Sueca 20', 39.461, -0.374,
     '2026-12-25 22:00', 18)
)
insert into public.events
  (artist_profile_id, title, description, genres, venue_id, venue_name, address, location, starts_at, ends_at, price)
select
  artist_id,
  title,
  description,
  array[genre],
  venue_id,
  venue_name,
  address,
  st_setsrid(st_makepoint(lng, lat), 4326)::geography,
  starts_local::timestamp at time zone 'Europe/Madrid',
  (starts_local::timestamp + interval '2 hours') at time zone 'Europe/Madrid',
  price
from nuevos;

commit;
