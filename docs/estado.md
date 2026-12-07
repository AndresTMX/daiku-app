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
| `daiku-db` | Migraciones: cierre de privilegios por defecto, acceso y permisos, sucursales, clientes (contactos, domicilios, comentarios), búsqueda de clientes, relación de contactos, enlace de Maps y `user_directory`. 167 pruebas pgTAP en verde. | — (todo commiteado) |
| `daiku-functions` | Estructura inicial y CI | — (falta `requirePermission`; `inviteUser` pospuesto) |
| `daiku-app` | Auth, shell, sucursales, clientes (búsqueda en BD, scroll infinito, realtime, detalle, alta; contactos y domicilios editables y archivables, drawers, autores de comentarios con avatar), inicio con vista previa y página de alta de prospectos (solo el paso 1 es real). `tsc`, lint, 74 pruebas unitarias y e2e (113 checks) en verde. | — (todo commiteado) |

## Pendientes, en orden

1. **daiku-functions:** `requirePermission` en `_shared/`. `inviteUser` **pospuesto**.
2. **Investigar el pico de la primera interacción** del buscador de clientes (~140 ms a x1, ~600 ms a x4; `createElement` de React). Plan: React Profiler vía Playwright; meta < 100 ms con CPU x4.
3. **Cuenta local vieja** `admin@daiku.local`: pendiente de que se decida si se borra.
4. **Prospectos reales:** persistir los pasos 2 a 4 (levantamiento, proyecto) tras el diseño de BD de prospectos, proyectos y visitas. Hoy «Crear prospecto» está deshabilitado.
5. **Permiso propio de prospectos** cuando se modelen los proyectos; por ahora `clients:manage` (`routeAccess.prospectCreate`).
6. **`PersonAvatar` como enlace:** no hay página de perfil; decidir si apunta a usuarios o a clientes.
7. **Proceso Vite huérfano** posible tras `e2e/run.sh` (el hijo node de vite); revisar que el script lo termine.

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
- Botón «Nuevo prospecto» (único elemento real del dashboard) solo abre la página de alta: elegir o crear cliente, levantamiento (cuándo, dónde, quién va y con quién), detalles del proyecto y archivos. Contenido de 1200px máximo y centrado.
- El cliente se elige con un **select con búsqueda** (`ClientPicker`); el autocompletado se descartó.
- Los formularios del módulo de clientes van en **drawer** (más accesible que modal).

## Decisiones técnicas que no se deducen del código

- Escrituras solo por RPC; `authenticated` no tiene `INSERT` ni `DELETE` en ninguna tabla. Los guardarraíles de `daiku-db/supabase/tests/database/00_guardrails.test.sql` lo verifican y obligan a que toda RPC llame a `check_permission`.
- No indexar expresiones con funciones propias: se evalúan con los privilegios de quien escribe. `clients.search_text` se mantiene con triggers `SECURITY DEFINER` y lleva el índice GIN trigram.
- PostgREST corta en 1000 filas (`max_rows`): los listados grandes usan RPC con cursor.
- El input de búsqueda nunca se controla con la URL (pierde teclas); ver `useUrlSearchText`.
- Autores y responsables se resuelven con `user_directory` (sin correos, permiso `clients:read`), no con `list_users`.
- Un e2e intermitente fue una carrera del propio test (el textarea coincidía con `getByText`), ya corregida.
- Realtime solo invalida cachés de RTK Query; no se usa el contenido del evento.
- Arquitectura del frontend y gotchas: `CLAUDE.md`. Seguridad y permisos: `daiku-db/docs/acceso-permisos.md`.

## Cómo trabajar (entorno)

- Windows + WSL2 (Ubuntu, usuario `andres`). Repos en `/home/andres/`. Node necesita `source ~/.nvm/nvm.sh`; el CLI de Supabase está en `/home/linuxbrew/.linuxbrew/bin`.
- Desde Windows, para comandos largos usar un script y `wsl -d Ubuntu -u andres -- bash <script>`; el quoting en línea falla con rutas con espacios.
- BD local: en `daiku-db`, `supabase db reset`, luego `scripts/dev-create-admin.sh` (lee el `.env`, ignorado por git) y `supabase test db`.
- App: `scripts/sync-db.sh` regenera `database.types.ts` y `permissions.ts` tras cambiar la BD. Para cambios de código basta `tsc` y lint; `pnpm test` y `pnpm e2e` (levanta usuarios y datos de prueba, limpia al terminar) antes de cerrar.
- Docs de HeroUI v3: copia local en `node_modules/@heroui/react/docs/components/*.md` (el MCP falla por red). Con pnpm los symlinks no se leen por UNC: copiar con un script de WSL.
