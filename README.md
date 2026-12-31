# iMusicConnect

App móvil para descubrir música en directo cerca de ti: conecta a oyentes, artistas y salas. Proyecto universitario en equipo.

React Native + Expo, servidor Express y Supabase, en un monorepo con npm workspaces y TypeScript.

## Mi aportación

Soy Axel Del Aguila Perez. El proyecto es de todo el equipo y el historial conserva la autoría de cada commit; esta copia es para enseñar mi parte:

- **Mapa de eventos:** la primera versión, con ubicación, buscador de lugares y filtros. La búsqueda por distancia se hace en la base de datos ([función SQL](supabase/migrations/20261022170000_nearby_map_points.sql)).
- **Página de evento:** la primera versión, con el cartel, el lugar, el precio y las reseñas.
- **Onboarding:** ciudad, géneros y tipo de cuenta, y creación del perfil si eres artista ([código](apps/mobile/src/features/onboarding), [migración](supabase/migrations/20261130120000_onboarding_profiles.sql)).
- **Solicitudes de contratación:** guardarlas, la bandeja para aceptarlas o rechazarlas y sus permisos, sobre el formulario de un compañero ([migración](supabase/migrations/20261214120000_booking_requests.sql)).
- **Borrado** de publicaciones y canciones por parte del artista.
- **Tests:** 121 casos del mapa y del feed de artistas seguidos ([código](apps/mobile/__tests__)).

### Cómo usé la IA

Desarrollé la mayor parte con Claude Code, y esos commits llevan `Co-Authored-By: Claude`. Lo usé para funcionalidades completas, desde la migración SQL hasta la pantalla, y para generar los tests a partir de las pruebas de aceptación del equipo.

Los tests se quedaron un tiempo en una rama aparte. Al integrarlos, dos fallaban porque la app había cambiado. La próxima vez los integraría desde el principio y los ejecutaría en cada pull request.

## Qué se puede hacer

- **Mapa de eventos** cercanos, con filtros por distancia, fechas, género y texto.
- **Página de evento** con cartel, lugar, precio y reseñas.
- **Resumen de opiniones con IA** a partir de las reseñas.
- **Seguir a artistas** y ver sus publicaciones en un feed.
- **Publicar** eventos, publicaciones y fragmentos de canciones.
- **Solicitudes de contratación** a artistas, con bandeja para aceptarlas o rechazarlas. El aviso por correo es simulado.

## Cómo encajan las piezas

- La app lee y escribe en Supabase directamente; los permisos por fila (RLS) y las funciones SQL están en `supabase/migrations`.
- El servidor Express se encarga de lo que necesita claves privadas: el resumen con IA y las solicitudes de contratación.
- El resumen con IA filtra las reseñas, reutiliza el resumen guardado si no hay cambios y solo entonces llama al modelo. El proveedor está aislado en `apps/server/src/services/aiProvider.ts`.

## Estructura

- `apps/mobile` — app (Expo Router, `src/app` = pantallas)
- `apps/server` — API Express
- `packages/shared` — tipos y constantes compartidos
- `supabase` — migraciones y datos de prueba

## Puesta en marcha

1. Instalar dependencias en la raíz: `npm install`
2. Copiar los `.env.example` a `.env`:
   - `apps/mobile/.env` (supabase URL/anon key; `EXPO_PUBLIC_SERVER_URL` es **opcional**: si falta o apunta a `localhost`, la app usa la IP de Expo/Metro para llegar al server en móvil físico)
   - `apps/server/.env` (puerto, supabase URL y service role key; y si `AI_PROVIDER=nvidia`, su API key)
3. Arrancar: `npm run dev:server` y en otra terminal `npm run dev:mobile`

**Importante:** Expo solo inyecta las variables `EXPO_PUBLIC_*` al arrancar. Si cambias el `.env` de `apps/mobile`, reinicia con `npx expo start --clear`. Si falta alguna variable, la app falla al arrancar con un mensaje de "Variables de entorno inválidas".

## Overview de IA (resumen de opiniones)

**No es una pantalla ni una pestaña propia.** Se accede desde la ficha de un evento:

1. Abre un evento desde «Cerca de mí», desde el mapa («Saber más») o desde los conciertos de un artista.
2. Baja hasta la sección **Reseñas**.
3. En la tarjeta **«Resumen con IA de las opiniones»**, pulsa **«Generar resumen con IA»**. Si ya se generó, verás el texto y el botón **«Actualizar resumen»**.

También aparece en el **perfil de un artista**, en la pestaña **Reseñas**, debajo de sus reseñas destacadas. En ese caso el resumen agrupa las opiniones de sus **últimos 5 eventos pasados** (como organizador o como invitado).

Necesitas sesión iniciada y al menos una reseña con comentario. Si el servidor no responde, la tarjeta muestra un error con **«Reintentar»** en lugar de desaparecer.

Comprobación rápida si no sale:

- `npm run dev:server` arrancado.
- `EXPO_PUBLIC_SERVER_URL` en `apps/mobile/.env`: si lo defines, usa la **IP local del PC** (no `localhost` en móvil físico); si falta o es `localhost`, la app toma la IP de Metro automáticamente. Reinicia con `npx expo start --clear`.
- `apps/server/.env` con `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `AI_PROVIDER=nvidia`, `NVIDIA_API_KEY` y un `AI_MODEL` válido de NVIDIA NIM (por defecto `nvidia/nemotron-3.5-bolt-e4b`).

El resumen queda guardado en Supabase: al salir y volver a la ficha (o al reiniciar la app) se recupera con un GET, sin volver a llamar a la IA mientras no haya reseñas nuevas.

Endpoints (todos requieren JWT):

- `GET /api/review-summary/status/:targetType/:targetId` — conteo barato para decidir si el botón se muestra.
- `GET /api/review-summary/:targetType/:targetId` — resumen guardado (404 si aún no existe).
- `POST /api/review-summary/:targetType/:targetId` — genera o devuelve la caché vigente.

`:targetType` admite `event`, `album`, `track` y `artist`. Para `artist`, agrega las reseñas de sus últimos 5 eventos pasados. El resumen de artista requiere aplicar la migración `supabase/migrations/20261202_ai_summary_artist.sql`.

## Tests

```bash
npm test --workspace=apps/mobile
npm run test:coverage --workspace=apps/mobile
```

Cubren la lógica del mapa y sus filtros (RF1), el feed y los seguimientos de artistas (RF2) y la validación de reseñas. Supabase está simulado, así que no hacen falta claves ni conexión. La cobertura se mide solo sobre los módulos de RF1 y RF2, con un mínimo del 90 %.
