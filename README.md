# iMusicConnect

App móvil (React Native + Expo) + servidor Express + Supabase, en un monorepo npm workspaces.

## Estructura

- `apps/mobile` — app (Expo Router, `src/app` = pantallas)
- `apps/server` — API Express
- `packages/shared` — tipos y constantes compartidos

## Puesta en marcha

1. Instalar dependencias en la raíz: `npm install`
2. Copiar los `.env.example` a `.env`:
   - `apps/mobile/.env` (supabase URL/anon key, y `EXPO_PUBLIC_SERVER_URL` con la **IP local del PC**, nunca `localhost`, si pruebas en móvil físico)
   - `apps/server/.env` (puerto, supabase URL y service role key; y si `AI_PROVIDER=nvidia`, su API key)
3. Arrancar: `npm run dev:server` y en otra terminal `npm run dev:mobile`

**Importante:** Expo solo inyecta las variables `EXPO_PUBLIC_*` al arrancar. Si cambias el `.env` de `apps/mobile`, reinicia con `npx expo start --clear`. Si falta alguna variable, la app falla al arrancar con un mensaje de "Variables de entorno inválidas".
