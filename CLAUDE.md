# daiku-app

Frontend de Daiku. Repo hermano de `daiku-db` (migraciones) y `daiku-functions` (Edge Functions).

## Stack
- Vite + React 19 + TypeScript + Tailwind 4 + HeroUI v3, pnpm 12.26.0.
- Lint con oxlint; pruebas con Vitest + Testing Library (happy-dom).
- Pendiente de añadir con el primer módulo: React Router, Redux Toolkit (RTK Query), `@supabase/supabase-js`, Playwright (e2e). Referencia de patrones: `/home/andres/test-heroui-v3` (auth, guards, estructura `app/core/modules/shared`).

## Rutas
- `/home/andres/daiku-app`
- `src/`: código; `src/test-setup.ts`: setup de Vitest.

## Comandos
- `pnpm dev` | `pnpm build` (tsc + vite) | `pnpm lint` | `pnpm test`.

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
