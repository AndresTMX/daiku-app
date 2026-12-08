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
- `src/modules/<módulo>/`: ver "Arquitectura". Hoy: `auth` (login y `/cambiar-contrasena`), `branches`, `clients`, `projects` (listado con scroll infinito, orden por actualización o próxima visita, filtro por etapa y «sin movimiento», color por estatus; página de proyecto con pestañas Resumen, Levantamientos, Eventos, Cotización, Archivos e Historial), `prospects` (el alta persiste con `create_prospect` y redirige al proyecto), `roles` (solo lectura), `users` (directorio, alta, restablecer y suspender vía Edge Functions) y `dashboard` (tarjeta «Proyectos» real; indicadores, estatus y agenda son ejemplos). Eventos, Cotización y Archivos son vistas conceptuales (`*Preview`), sin datos reales; el inventario de Levantamientos también.
- **Dónde nos quedamos y qué falta (los tres repos): `docs/estado.md`. Léelo al empezar una sesión y actualízalo al cerrarla.**
- `src/shared/`: iconos y piezas comunes. `scripts/sync-db.sh`: regenera tipos y permisos desde `daiku-db`.
- `e2e/`: Playwright contra el stack local de `daiku-db` (en la CI corre el job `e2e`).
- `vercel.json`: reescritura de toda ruta a `/index.html` (SPA).

## Comandos
- `pnpm dev` | `pnpm build` (tsc + vite) | `pnpm lint` | `pnpm test`.
- `scripts/sync-db.sh`: regenera `database.types.ts` y `permissions.ts` y crea `.env.local`; correrlo tras cada migración de `daiku-db` (stack local levantado).
- `pnpm e2e`: login, menú y 403 en un navegador real; necesita el stack de `daiku-db` levantado y Chromium (`pnpm exec playwright install chromium`).

## Arquitectura
Misma guía que `/home/andres/test-heroui-v3/CLAUDE.md` (secciones "Estructura", "Clasificación de componentes" y "Estado"): ahí está el detalle; aquí lo que no se puede olvidar.

```
src/modules/<módulo>/
  domain/          reglas y tipos puros; sin React, sin RTK, sin cliente de BD
  application/     endpoints RTK Query en {módulo}API.ts (y {módulo}UISlice si hay estado de UI compartido)
  infrastructure/  acceso a datos (llamadas a Supabase)
  presentation/    pages, containers, components, modals, drawers, widgets, hooks
  router.tsx       rutas del módulo        index.ts   barrel: única API pública
```

- Flujo `presentation → application → infrastructure`; `domain` no depende de nadie. La UI nunca llama a Supabase directo.
- Otros módulos importan solo lo que exporta el `index.ts`. Lo que usan 2+ módulos se promueve a `shared/`. No se crean capas vacías.
- `pages` componen containers y no tienen lógica. `containers` traen datos, manejan estado y hacen las mutaciones. `components` son presentacionales (props y eventos, sin store ni red). `modals` y `drawers` reciben `isOpen`/`onOpenChange` del padre, no hacen fetch y envuelven un container. **Los formularios van en `Drawer`** (accesibilidad): `FormDrawer` (botón de cierre visible, `isDismissable={false}`, 448px, `Drawer.Body` con scroll y `DrawerFormActions` fijo al pie) y el foco vuelve al botón que lo abrió. El modal queda para confirmaciones cortas.
- Popover, Dropdown y Tooltip no son diálogos: van en `components/`.
- RTK Query: un `application/{módulo}API.ts` por módulo, tags por entidad con `id` y `'LIST'`, y toda mutación invalida ambos. No se copian datos de RTK a un slice.
- Estado, en este orden: dato del servidor → RTK Query; compartible por enlace o que sobreviva a F5 (filtros, orden, pestaña, id) → URL con `useSearchParams` y valores por defecto; compartido entre componentes sin relación → slice; lo demás → `useState`.
- Iconos solo desde `shared/icons`; HeroUI se importa directo de `@heroui/react`.
- Listados que pueden crecer: `build.infiniteQuery` de RTK Query con cursor `(name, id)` y la RPC de búsqueda de la BD (PostgREST corta en 1000 filas). `useInfiniteScroll` (IntersectionObserver) pide la siguiente página, y siempre hay un botón «Cargar más» de respaldo. Búsqueda y filtros van en la URL, con debounce, y el input nunca se controla con la URL (`useUrlSearchText`: perdería teclas). El estado del listado vive en un hook del módulo (`useClientsList`), no en el container. La BD busca por palabras en cualquier orden (nombre y contactos) y devuelve el total solo en la primera página. Realtime (`clientsRealtime.ts`, un canal compartido) solo invalida cachés desde `onCacheEntryAdded`; los datos se piden por la vía normal. «← Clientes» vuelve con la búsqueda vía `state` del router (`clientsListPath` lo valida).

## Autorización
- Toda ruta se declara con `accessRoute(access, …)`; sin `access` no compila. Un 403 se muestra dentro del layout, no como redirección.
- El menú y los guards leen `my_permissions()`; la barrera real es `check_permission` en la BD.
- Todo `next` de redirección pasa por `safeNextPath`. Los nombres de módulo y acción salen de `permissions.ts` (generado, no se edita).
- Las cuentas las crea un admin con contraseña temporal (Edge Function `createUser`); no hay invitación por correo. Con `must_change_password` la app redirige a `/cambiar-contrasena` (`core/auth/passwordChange.ts`) y la BD niega todo hasta que se cambie (`changePassword`). GoTrue cierra todas las sesiones al cambiar la contraseña, así que la app vuelve a iniciar sesión con la nueva.
- Sin hacer todavía: recuperar contraseña por correo (espera al SMTP de producción).

## Flujo
1. Rama desde `main`, cambio + prueba.
2. `pnpm lint && pnpm build && pnpm test` en local.
3. PR a `main`. Merge solo con CI verde (check `app`) y 1 aprobación de otra persona. El job `e2e` es un check aparte (aún no requerido en el ruleset): levanta `daiku-db` en el runner con la variable de repositorio `DB_REF` (por defecto `main`; mientras el PR de la BD no esté mergeado, apúntala a su rama `mvp-v0.1`).
4. Rama de trabajo actual: `mvp-v0.1` (en los tres repos). Orden de merge: `daiku-db`, `daiku-functions`, `daiku-app`.
5. Despliegue en Vercel (SPA): variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` (solo la publishable key). En vitest esas variables se definen con valores de prueba en `vite.config.ts`.

## Reglas
- Solo valores públicos en `VITE_*` (publishable key); la secret key nunca va aquí.
- Docs de HeroUI: primero locales en `node_modules/@heroui`; el MCP puede fallar por red.
- Sin push directo a `main` (ruleset en GitHub).

## Gotchas
- HeroUI `Autocomplete.Trigger` no es `role=button`, y su `ClearButton` (aun oculto) coincide con `getByRole('button', {name:/Cliente/})`: en e2e se hace clic por texto. En los selectores de cliente se usa `ClientPicker` (con búsqueda), no un autocompletado.
- Enlaces de Google Maps: se validan en la BD (CHECK) y con `isMapsUrl` (regex espejo); solo se renderizan como `<a target="_blank" rel="noopener noreferrer">` si pasan.
- Todo `api.injectEndpoints` lleva `...injectOptions` (de `core/store/api`): con HMR, RTK ignora un endpoint que ya existe con el mismo nombre y, si cambió de `query` a `infiniteQuery`, la pantalla falla con «use…Query is not a function» hasta recargar. Si aun así aparece ese error, recarga la página (F5).
- `modules/<módulo>/router.tsx` importa `routeAccess` de `app/` (módulo → app): compromiso para que router y menú compartan una sola fuente de acceso. Si crece, `routeAccess` pasa a `core/auth`.
- `useCan` solo decide qué mostrar; un UPDATE sin permiso en RLS no falla, afecta 0 filas (por eso se pide la fila de vuelta).
- Un `<dt class="sr-only">` (absolute) sin ancestro `relative` hace crecer el documento: el `main` del layout es `relative`; en componentes nuevos verifica que el contenedor lo sea.
- Los barrels (`index.ts`) de un módulo arrastran el cliente de Supabase al código de dominio: dentro de otro módulo, importa los tipos y reglas puras desde `domain/`.
- Un `Set` no es serializable en el store de Redux: usa arreglos u objetos.
- Un Vite suelto en el puerto 5173 bloquea el e2e (`e2e/run.sh` usa `--strictPort`): ciérralo antes de `pnpm e2e`.
- Node local 22.13: algunos paquetes piden ≥22.22 (por eso `happy-dom` y no `jsdom`).
