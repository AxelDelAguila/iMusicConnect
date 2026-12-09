# iMusicConnect

App móvil (React Native + Expo) + servidor Express + Supabase, en un monorepo npm workspaces.

## Estructura

- `apps/mobile` — app (Expo Router, `src/app` = pantallas)
- `apps/server` — API Express
- `packages/shared` — tipos y constantes compartidos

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
