# Estado del proyecto y pendientes

Punto de retoma para una sesión nueva. Actualizar al cerrar cada sesión. Cubre los tres repos (`daiku-db`, `daiku-functions`, `daiku-app`). Sin datos de negocio: los repos son públicos.

Última actualización: 2026-12-07.

## Qué leer al empezar

1. Este documento.
2. El `CLAUDE.md` de cada repo en el que se vaya a trabajar: `/home/andres/daiku-db/CLAUDE.md`, `/home/andres/daiku-functions/CLAUDE.md` y `/home/andres/daiku-app/CLAUDE.md`. Traen stack, comandos, flujo de migraciones o deploy y gotchas. Se cargan solos si la sesión se abre dentro del repo; si se abre desde `C:\Users\AndresDev`, hay que leerlos.
3. `daiku-db/docs/acceso-permisos.md` (seguridad y permisos) y `daiku-db/docs/testing.md` (política de pruebas) antes de tocar la BD. `daiku-db/docs/propuesta-modulos-iniciales.md` existe solo en local y no se commitea: trae datos del negocio y el repo es público.

## Dónde estamos

Rama `feat/acceso` en los tres repos, solo local (nada subido). Se renombrará con `git branch -m` al cerrar el slice. Primer módulo = acceso, permisos y sucursales, más clientes.

| Repo | Hecho | Sin commitear |
|---|---|---|
| `daiku-db` | Migraciones: cierre de privilegios por defecto, acceso y permisos, sucursales, clientes (contactos, domicilios, comentarios), búsqueda de clientes. 143 pruebas pgTAP en verde. | `20261207203000_clients.sql`, `20261207213000_clients_search.sql`, sus pruebas, guardarraíles y docs |
| `daiku-functions` | Estructura inicial y CI | — (falta `requirePermission` y `inviteUser`) |
| `daiku-app` | Auth, shell, sucursales y clientes (listado con búsqueda en BD, scroll infinito, total, realtime, detalle, alta). `tsc`, lint, 49 pruebas unitarias, build y e2e completo en verde. | Todo el módulo de clientes, tipos regenerados, e2e, `CLAUDE.md` y este documento |

## Pendientes, en orden

1. **Commits** del trabajo sin commitear (proponer y esperar confirmación). Mensajes en español, Conventional Commits, sin `Co-Authored-By`, `git add` con rutas explícitas.
   - db: `feat: clientes con contactos, domicilios y comentarios`; `feat: búsqueda por palabras y paginación por cursor de clientes` (search_text, índice trigram, total, realtime).
   - app: `chore: regenera tipos y permisos con el módulo de clientes`; `feat: módulo de clientes con listado, detalle y alta`; `feat: búsqueda en la BD, scroll infinito y tiempo real en clientes`; `test: e2e de clientes`; `docs: estado y arquitectura de clientes`.
2. **Decidir** `e2e/search-probe.mjs` (sin versionar): propuesta, borrarlo, el e2e ya cubre el caso.
3. **daiku-functions:** `requirePermission` en `_shared/` y la Edge Function `inviteUser`.
4. **Investigar el pico de la primera interacción** del buscador de clientes (~140 ms a x1, ~600 ms a x4; `createElement` de React). Siguiente paso: React Profiler.
5. **Falla intermitente del e2e**, vista una vez y sin causa conocida. Si reaparece, capturar la salida completa.
6. **Cuenta local vieja** `admin@daiku.local`: pendiente de que se decida si se borra.
7. **Autocompletado** de clientes (límite 5) para la página de nuevo prospecto.
8. **Diseño conceptual** (sin detalle de BD todavía): prospectos, proyectos, visitas y dashboard.

## Cierre del slice (con orden explícito del usuario)

Orden de merge: db → functions → app.
1. Renombrar la rama y subirla en cada repo.
2. PRs de gobierno `chore/codeowners` por separado (`* @<aprobador>`). Requiere que el aprobador acepte las invitaciones a los tres repos.
3. PRs de funcionalidad.
4. Activar `require_code_owner_review` en el ruleset, ya con CODEOWNERS mergeado.
5. Preguntar antes de borrar las ramas aparcadas `docs/flujo-de-trabajo`.

`main` está protegido: PR, 1 aprobación, CI verde, historial lineal, solo rebase-merge, sin bypass.

## Decisiones de producto

- **Prospecto** = proyecto sin cotización aceptada. No hay clientes sin proyectos: se crean dentro del proceso.
- Por ahora el **administrador hace todo** (es el único rol).
- **«Sin movimiento»** de un proyecto = cambio de estatus.
- Las **citas** deben considerar la agenda de cada usuario.
- **Facturado** = factura emitida.
- Al **aceptar una cotización** se pide un anticipo (ver el proceso del Excel del negocio, que no se sube al repo).
- **Dashboard inicial:** widgets conceptuales (prospecciones del mes, proyectos sin actualizar desde su ingreso, facturado del mes). Sin costos: no hay datos para calcularlos.
- Botón «Nuevo prospecto» lleva a una página para elegir o crear cliente, agendar el levantamiento (fotos y medidas), detalles del proyecto y archivos.

## Decisiones técnicas que no se deducen del código

- Escrituras solo por RPC; `authenticated` no tiene `INSERT` ni `DELETE` en ninguna tabla. Los guardarraíles de `daiku-db/supabase/tests/database/00_guardrails.test.sql` lo verifican y obligan a que toda RPC llame a `check_permission`.
- No indexar expresiones con funciones propias: se evalúan con los privilegios de quien escribe. `clients.search_text` se mantiene con triggers `SECURITY DEFINER` y lleva el índice GIN trigram.
- PostgREST corta en 1000 filas (`max_rows`): los listados grandes usan RPC con cursor.
- El input de búsqueda nunca se controla con la URL (pierde teclas); ver `useUrlSearchText`.
- Realtime solo invalida cachés de RTK Query; no se usa el contenido del evento.
- Arquitectura del frontend y gotchas: `CLAUDE.md`. Seguridad y permisos: `daiku-db/docs/acceso-permisos.md`.

## Cómo trabajar (entorno)

- Windows + WSL2 (Ubuntu, usuario `andres`). Repos en `/home/andres/`. Node necesita `source ~/.nvm/nvm.sh`; el CLI de Supabase está en `/home/linuxbrew/.linuxbrew/bin`.
- Desde Windows, para comandos largos usar un script y `wsl -d Ubuntu -u andres -- bash <script>`; el quoting en línea falla con rutas con espacios.
- BD local: en `daiku-db`, `supabase db reset`, luego `scripts/dev-create-admin.sh` (lee el `.env`, ignorado por git) y `supabase test db`.
- App: `scripts/sync-db.sh` regenera `database.types.ts` y `permissions.ts` tras cambiar la BD. Para cambios de código basta `tsc` y lint; `pnpm test` y `pnpm e2e` (levanta usuarios y datos de prueba, limpia al terminar) antes de cerrar.
- Docs de HeroUI v3: copia local en `node_modules/@heroui/react/docs/components/*.md` (el MCP falla por red). Con pnpm los symlinks no se leen por UNC: copiar con un script de WSL.
