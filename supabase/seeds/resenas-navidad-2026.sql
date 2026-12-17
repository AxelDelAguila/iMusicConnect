-- 60 reseñas (5 por evento) de los 12 eventos de eventos-navidad-2026.sql.
-- Autores: los 7 oyentes de prueba (a0000000-…-0001 a 0007). Ninguno repite evento.
-- Fecha: unas horas después de que termine cada evento.
-- Requiere que existan los eventos; se enlazan por título entre el 17 y el 25/12/2026.

begin;

with nuevas (title, user_n, rating, comment) as (
  values
    -- Voz y madera en la Plaza de la Virgen (folk)
    ('Voz y madera en la Plaza de la Virgen', 1, 5, 'Precioso con la catedral de fondo. Se me olvidó hasta el frío.'),
    ('Voz y madera en la Plaza de la Virgen', 7, 4, 'Muy bonito, aunque desde atrás se oía poco.'),
    ('Voz y madera en la Plaza de la Virgen', 6, 5, 'Su voz al aire libre pone los pelos de punta.'),
    ('Voz y madera en la Plaza de la Virgen', 4, 4, 'Íntimo y cercano. Faltaron sitios para tanta gente.'),
    ('Voz y madera en la Plaza de la Virgen', 5, 3, 'Bonito, pero el ruido de la plaza molestaba a ratos.'),

    -- Cabanyal en llamas (rock)
    ('Cabanyal en llamas', 3, 5, 'Más potentes que nunca. Los temas nuevos pintan muy bien.'),
    ('Cabanyal en llamas', 6, 4, 'Ambientazo, pero la voz iba algo baja en la mezcla.'),
    ('Cabanyal en llamas', 2, 5, 'Pogo desde el primer tema. Salí sin voz.'),
    ('Cabanyal en llamas', 7, 4, 'Gran concierto. La sala se quedó algo pequeña.'),
    ('Cabanyal en llamas', 4, 3, 'Buena banda, pero demasiado alto para mi gusto.'),

    -- Rimas de medianoche (hip hop)
    ('Rimas de medianoche', 2, 5, 'Qué directo. Ruzafa entera saltando hasta el final.'),
    ('Rimas de medianoche', 3, 4, 'Letras muy curradas y buen flow. Se hizo corto.'),
    ('Rimas de medianoche', 5, 5, 'El scratch en directo fue lo mejor de la noche.'),
    ('Rimas de medianoche', 1, 4, 'Mucha energía. El micro falló en un tema.'),
    ('Rimas de medianoche', 6, 3, 'Empezó con casi una hora de retraso.'),

    -- Pulso Turia (electrónica)
    ('Pulso Turia', 4, 4, 'Visuales increíbles en el Turia. Ojalá hubiera durado más.'),
    ('Pulso Turia', 2, 5, 'Bailar bajo el cielo en pleno Turia, una pasada.'),
    ('Pulso Turia', 5, 4, 'Muy buena sesión. Hacía bastante frío, eso sí.'),
    ('Pulso Turia', 7, 4, 'Gran ambiente y gratis. Repetiría sin dudar.'),
    ('Pulso Turia', 1, 3, 'La música genial, pero costaba oírla desde lejos.'),

    -- Jazz a la luz de las velas (jazz, 15 €)
    ('Jazz a la luz de las velas', 5, 5, 'Íntimo y elegante. Merece cada euro de la entrada.'),
    ('Jazz a la luz de las velas', 1, 5, 'Velas, jazz y su voz. Noche perfecta.'),
    ('Jazz a la luz de las velas', 6, 4, 'Precioso, aunque las mesas estaban muy juntas.'),
    ('Jazz a la luz de las velas', 4, 5, 'Me sorprendió muchísimo en jazz. Volveré seguro.'),
    ('Jazz a la luz de las velas', 3, 4, 'Muy buen nivel. Algo cara para una hora de concierto.'),

    -- Tres acordes, cero villancicos (punk)
    ('Tres acordes, cero villancicos', 2, 3, 'Mucha energía, pero se quedó corto: apenas 40 minutos.'),
    ('Tres acordes, cero villancicos', 3, 5, 'Rápido, ruidoso y sin pausas. Justo lo prometido.'),
    ('Tres acordes, cero villancicos', 7, 4, 'Divertidísimo. Ni un villancico, cumplieron.'),
    ('Tres acordes, cero villancicos', 5, 4, 'Buen cambio de estilo para Los Naranjos.'),
    ('Tres acordes, cero villancicos', 6, 3, 'Demasiado caótico para mí, pero el público lo gozó.'),

    -- Groove en la plaza (funk)
    ('Groove en la plaza', 6, 5, 'Toda la plaza bailando. Qué buen rollo de barrio.'),
    ('Groove en la plaza', 1, 4, 'No esperaba a Niebla Norte haciendo funk y me encantó.'),
    ('Groove en la plaza', 4, 5, 'Los vientos en directo, espectaculares.'),
    ('Groove en la plaza', 2, 4, 'Muy bueno. Costó encontrar sitio cerca.'),
    ('Groove en la plaza', 7, 3, 'El sonido se perdía un poco al aire libre.'),

    -- Noches de terciopelo (R&B)
    ('Noches de terciopelo', 4, 5, 'Ambiente de club perfecto. Su voz en directo, brutal.'),
    ('Noches de terciopelo', 6, 4, 'Muy elegante. Eché de menos algún tema más movido.'),
    ('Noches de terciopelo', 3, 4, 'Buena noche para ir en pareja.'),
    ('Noches de terciopelo', 1, 5, 'Me emocionó. Pau Low en R&B es otra cosa.'),
    ('Noches de terciopelo', 5, 3, 'Agradable, pero algo monótono hacia el final.'),

    -- Solsticio indie (indie)
    ('Solsticio indie', 1, 5, 'Las canciones más bonitas de Los Naranjos, una tras otra.'),
    ('Solsticio indie', 5, 4, 'Un set muy cuidado. Gran forma de cerrar el día.'),
    ('Solsticio indie', 4, 4, 'Melódico y tranquilo. Ideal entre semana.'),
    ('Solsticio indie', 7, 5, 'Mi concierto favorito suyo hasta ahora.'),
    ('Solsticio indie', 2, 3, 'Eché de menos su lado más cañero.'),

    -- Metal antes de Nochebuena (metal, 12 €)
    ('Metal antes de Nochebuena', 3, 5, 'Brutal. Lo de los tapones no era broma.'),
    ('Metal antes de Nochebuena', 7, 4, 'Pesadísimo, en el buen sentido. Gran sonido.'),
    ('Metal antes de Nochebuena', 2, 5, 'El mejor desahogo antes de las cenas familiares.'),
    ('Metal antes de Nochebuena', 5, 4, 'Muy buen directo y la entrada, bien de precio.'),
    ('Metal antes de Nochebuena', 6, 2, 'Demasiado fuerte incluso con tapones. No es lo mío.'),

    -- Nochebuena pop frente al mar (pop)
    ('Nochebuena pop frente al mar', 6, 5, 'Atardecer, mar y su voz. Nochebuena perfecta.'),
    ('Nochebuena pop frente al mar', 1, 5, 'Acabamos todos cantando el villancico final. Precioso.'),
    ('Nochebuena pop frente al mar', 7, 4, 'Muy bonito, aunque hizo bastante viento.'),
    ('Nochebuena pop frente al mar', 3, 4, 'Plan ideal antes de la cena. Gratis y genial.'),
    ('Nochebuena pop frente al mar', 4, 4, 'Buen ambiente familiar. Se hizo algo corto.'),

    -- Perreo de Navidad (reguetón, 18 €)
    ('Perreo de Navidad', 2, 5, 'Perreo hasta el cierre. Justo lo que necesitaba.'),
    ('Perreo de Navidad', 4, 4, 'Ambientazo, pero la sala estaba a reventar.'),
    ('Perreo de Navidad', 3, 3, 'Divertido, pero 18 € me parece caro.'),
    ('Perreo de Navidad', 6, 5, 'Pau Low sabe leer la pista como nadie.'),
    ('Perreo de Navidad', 5, 4, 'Buena sesión para bajar la cena de Navidad.')
)
insert into public.reviews (user_id, artist_profile_id, event_id, rating, comment, created_at, updated_at)
select
  ('a0000000-0000-0000-0000-00000000000' || n.user_n)::uuid,
  e.artist_profile_id,
  e.id,
  n.rating,
  n.comment,
  e.ends_at + n.user_n * interval '90 minutes',
  e.ends_at + n.user_n * interval '90 minutes'
from nuevas n
join public.events e
  on e.title = n.title
 and e.starts_at >= '2026-12-17' and e.starts_at < '2026-12-26';

commit;
