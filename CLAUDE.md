# daiku-app

Frontend de Daiku. Repo hermano de `daiku-db` (migraciones) y `daiku-functions` (Edge Functions).

## Stack
- Vite + React 19 + TypeScript + Tailwind 4 + HeroUI v3, pnpm 12.26.0.
- Lint con oxlint; pruebas con Vitest + Testing Library (happy-dom).
- React Router, Redux Toolkit (RTK Query sobre `fakeBaseQuery`), `@supabase/supabase-js` y Playwright (e2e, solo local). Patrones tomados de `/home/andres/test-heroui-v3`, con identificadores en inglés y UI en español.
- Identificadores en inglés; textos de UI y URLs de usuario en español (`/administracion/usuarios`).

## Rutas
- `/home/andres/daiku-app`
- `src/core/`: `supabase/` (cliente y tipos generados), `auth/` (sesión, guards, permisos), `store/` (RTK).
- `src/app/`: router, layouts con menú, `navigation.ts` y `routeAccess.ts` (el acceso de cada pantalla vive en un solo lugar).
- `src/modules/<módulo>/`: `infrastructure/` (acceso a datos), `presentation/{pages,containers,components}`. Hoy: `auth` (login).
- `src/shared/`: iconos y piezas comunes. `scripts/sync-db.sh`: regenera tipos y permisos desde `daiku-db`.
- `e2e/`: Playwright contra el stack local (no corre en la CI).

## Comandos
- `pnpm dev` | `pnpm build` (tsc + vite) | `pnpm lint` | `pnpm test`.
- `scripts/sync-db.sh`: regenera `database.types.ts` y `permissions.ts` y crea `.env.local`; correrlo tras cada migración de `daiku-db` (stack local levantado).
- `pnpm e2e`: login, menú y 403 en un navegador real; necesita el stack de `daiku-db` levantado y Chromium (`pnpm exec playwright install chromium`).

## Autorización
- Toda ruta se declara con `accessRoute(access, …)`; sin `access` no compila. Un 403 se muestra dentro del layout, no como redirección.
- El menú y los guards leen `my_permissions()`; la barrera real es `check_permission` en la BD.
- Todo `next` de redirección pasa por `safeNextPath`. Los nombres de módulo y acción salen de `permissions.ts` (generado, no se edita).
- Sin hacer todavía: aceptar invitación y recuperar contraseña (esperan a `inviteUser` y al SMTP de producción).

## Flujo
1. Rama desde `main`, cambio + prueba.
2. `pnpm lint && pnpm build && pnpm test` en local.
3. PR a `main`. Merge solo con CI verde (check `app`) y 1 aprobación de otra persona.

## Reglas
- Solo valores públicos en `VITE_*` (publishable key); la secret key nunca va aquí.
- Docs de HeroUI: primero locales en `node_modules/@heroui`; el MCP puede fallar por red.
- Sin push directo a `main` (ruleset en GitHub).

## Gotchas
- Node local 22.13: algunos paquetes piden ≥22.22 (por eso `happy-dom` y no `jsdom`).
