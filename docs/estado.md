# Estado del proyecto y pendientes

Punto de retoma para una sesión nueva. Actualizar al cerrar cada sesión. Cubre los tres repos (`daiku-db`, `daiku-functions`, `daiku-app`). Sin datos de negocio: los repos son públicos.

Última actualización: 2026-12-07.

## Qué leer al empezar

1. Este documento.
2. El `CLAUDE.md` de cada repo en el que se vaya a trabajar: `/home/andres/daiku-db/CLAUDE.md`, `/home/andres/daiku-functions/CLAUDE.md` y `/home/andres/daiku-app/CLAUDE.md`. Traen stack, comandos, flujo de migraciones o deploy y gotchas. Se cargan solos si la sesión se abre dentro del repo; si se abre desde `C:\Users\AndresDev`, hay que leerlos.
3. `daiku-db/docs/acceso-permisos.md` (seguridad y permisos) y `daiku-db/docs/testing.md` (política de pruebas) antes de tocar la BD. `daiku-db/docs/propuesta-modulos-iniciales.md` existe solo en local (excluido en `.git/info/exclude`) y no se commitea: trae datos del negocio y el repo es público.

## Dónde estamos

El MVP v0.1 ya está en `main` en los tres repos (PR #1 de cada uno, aprobados y mergeados; la rama `mvp-v0.1` se borró del remoto). Cada repo tiene `origin` en GitHub. Módulos hechos: acceso, permisos y sucursales, clientes, prospectos y proyectos, administración de usuarios y roles (solo lectura).

| Repo | Hecho |
|---|---|
| `daiku-db` | 14 migraciones: acceso y permisos, sucursales, clientes (contactos, domicilios con calle y números, comentarios, saneamiento por CHECK), búsqueda por cursor, proyectos (estatus, historial, visitas sin traslapes), `create_prospect` atómico, `search_projects`, `list_users` con sucursales y `must_change_password`, `list_roles` y `list_roles_overview`, y cambio de contraseña forzado en `check_permission`. 232 pruebas pgTAP. `deploy.yml` listo (se omite sin `SUPABASE_PROJECT_REF`). |
| `daiku-functions` | `createUser`, `resetUserPassword`, `setUserActive`, `changePassword` y `health`, con `_shared/`. `deploy.yml` listo (se omite sin `SUPABASE_PROJECT_REF`). |
| `daiku-app` | Auth con `/cambiar-contrasena` obligatorio; sucursales; clientes; proyectos (listado, página con pestañas; Eventos, Cotización, Archivos e inventario de Levantamientos son conceptuales); prospectos reales; roles; usuarios (alta, restablecer, suspender); dashboard con widgets de ejemplo. CI con job `app` y job `e2e`. |

## Pendientes, en orden

Producto:
1. **Slice `files`:** Storage + tabla `project_files` (hoy la pestaña Archivos es conceptual).
2. **Cambio de estatus de proyecto:** RPC (escribe en `project_status_history` y mueve `status_changed_at`) y UI. Hoy el estatus solo se fija al crear.
3. **Visitas y eventos reales:** la BD ya tiene `project_visits`; la pestaña Eventos y el inventario de Levantamientos son maqueta.
4. **Módulos de cotización.**
5. Dashboard: indicadores, estatus y agenda siguen siendo datos de ejemplo (faltan RPC agregadas).

Seguridad:
6. **AAL2/MFA para el módulo `users`** (I6 del supervisor de seguridad; diferido).
7. **Auditoría de acciones de cuentas** (I5; diferido): hoy crear, restablecer o suspender no deja registro.
8. Rol `admin` obligatorio para administrar cuentas es provisional: falta jerarquía de roles.

Preguntas abiertas de negocio:
- Estatus y etapas reales de un proyecto (los de `project_statuses` son provisionales).
- Cuántos días sin cambio de estatus cuentan como «sin movimiento» (`stale_after_days` es un valor de ejemplo).
- Visibilidad por sucursal: quién ve qué (hoy `admin` ve todas; el resto, las suyas).

Menores:
- Investigar el pico de la primera interacción del buscador de clientes (~140 ms a x1, ~600 ms a x4; `createElement` de React). Plan: React Profiler vía Playwright; meta < 100 ms con CPU x4.
- Decidir si se borra la cuenta local vieja `admin@daiku.local`.
- `PersonAvatar` como enlace: no hay página de perfil; decidir si apunta a usuarios o a clientes.
- Proceso Vite huérfano posible tras `e2e/run.sh`; revisar que el script lo termine.
- Recuperar contraseña por correo: espera al SMTP de producción.

## Sin verificar en la nube

Todo se ha probado contra el stack local. Los `deploy.yml` de db y functions ya corrieron en `main` contra el proyecto real (`SUPABASE_PROJECT_REF` configurada) y **abortaron sin cambiar nada**: el CLI 3.5.0 pide confirmación y en CI no hay terminal. Se corrige con `--yes` en el PR `fix/deploy-yes` de cada repo (el de `daiku-db` suma además el workflow manual `bootstrap-admin.yml`). Hasta que se mergeen y se apruebe el environment `production`, las migraciones y las Edge Functions siguen sin aplicarse en la nube. Tampoco verificados: el SMTP de producción y el plan de Supabase. Los ajustes de Auth de la nube (registro público, contraseña mínima, URL Configuration) se hacen a mano en el dashboard; `config.jsonc` solo rige en local.

## Cierre del slice y activación de producción

Hecho: PRs de funcionalidad de los tres repos mergeados (db → functions → app). La variable `DB_REF` de `daiku-app` vuelve a `main`. Los environments `production` de db y functions tienen un reviewer requerido.

Pendiente:
1. Mergear los PR `fix/deploy-yes` de `daiku-db` y `daiku-functions` (`--yes` en los pasos que escriben). Cada despliegue queda esperando la aprobación del reviewer del environment.
2. Primer admin en producción: workflow manual `bootstrap-admin.yml` (viene en el PR de `daiku-db`; usa secretos `BOOTSTRAP_ADMIN_*` y `SUPABASE_SECRET_KEY` del environment `production`) o a mano como indica `daiku-db/docs/despliegue.md`. Después, borrar esos secretos.
3. PRs de gobierno `chore/codeowners` por separado (`* @<aprobador>`; la rama existe local en los tres repos, sin subir, y hay que rebasarla sobre `main`). Requiere que el aprobador acepte las invitaciones.
4. Activar `require_code_owner_review` en el ruleset, ya con CODEOWNERS mergeado. El check `e2e` no parece obligatorio (el PR #1 de `daiku-app` se mergeó con el e2e en rojo): evaluar sumarlo cuando corra en verde.
5. Variables `VITE_SUPABASE_*` en Vercel.
6. Preguntar antes de borrar las ramas aparcadas `docs/flujo-de-trabajo`.

`main` está protegido: PR, 1 aprobación, CI verde, historial lineal, solo rebase-merge, sin bypass.

## Decisiones de producto

- **Prospecto** = proyecto sin cotización aceptada (etapa `prospect` del estatus). No hay clientes sin proyectos: se crean dentro del proceso.
- Por ahora el **administrador hace todo** (es el único rol).
- **«Sin movimiento»** de un proyecto = cambio de estatus.
- Las **citas** deben considerar la agenda de cada usuario (la BD impide traslapes por responsable).
- **Facturado** = factura emitida.
- Al **aceptar una cotización** se pide un anticipo (ver el proceso del Excel del negocio, que no se sube al repo).
- **Dashboard inicial:** widgets conceptuales (prospecciones del mes, proyectos sin actualizar desde su ingreso, facturado del mes). Sin costos: no hay datos para calcularlos.
- «Nuevo prospecto» abre la página de alta: elegir o crear cliente, levantamiento (cuándo, dónde, quién va y con quién) y detalles del proyecto; al guardar crea todo de forma atómica y redirige al proyecto. Contenido de 1200px máximo y centrado.
- El cliente se elige con un **select con búsqueda** (`ClientPicker`); el autocompletado se descartó.
- Los formularios van en **drawer** (más accesible que modal).
- Las cuentas se crean con **contraseña temporal** mostrada una vez; no hay invitación por correo.

## Decisiones técnicas que no se deducen del código

- Escrituras solo por RPC; `authenticated` no tiene `INSERT` ni `DELETE` en ninguna tabla. Los guardarraíles de `daiku-db/supabase/tests/database/00_guardrails.test.sql` lo verifican y obligan a que toda RPC llame a `check_permission`.
- No indexar expresiones con funciones propias: se evalúan con los privilegios de quien escribe. `clients.search_text` se mantiene con triggers `SECURITY DEFINER` y lleva el índice GIN trigram.
- PostgREST corta en 1000 filas (`max_rows`): los listados grandes usan RPC con cursor.
- El input de búsqueda nunca se controla con la URL (pierde teclas); ver `useUrlSearchText`.
- Autores y responsables se resuelven con `user_directory` (sin correos), no con `list_users`.
- Realtime solo invalida cachés de RTK Query; no se usa el contenido del evento.
- El cambio de contraseña forzado se aplica en la BD (`check_permission`), no solo en la SPA; la función `changePassword` reemplazó a `clearPasswordChangeFlag`.
- Arquitectura del frontend y gotchas: `CLAUDE.md`. Seguridad y permisos: `daiku-db/docs/acceso-permisos.md`.

## Cómo trabajar (entorno)

- Windows + WSL2 (Ubuntu, usuario `andres`). Repos en `/home/andres/`. Node necesita `source ~/.nvm/nvm.sh`; el CLI de Supabase está en `/home/linuxbrew/.linuxbrew/bin`.
- Desde Windows, para comandos largos usar un script y `wsl -d Ubuntu -u andres -- bash <script>`; el quoting en línea falla con rutas con espacios.
- BD local: en `daiku-db`, `supabase db reset`, luego `scripts/dev-create-admin.sh` (lee el `.env`, ignorado por git) y `supabase test db`.
- App: `scripts/sync-db.sh` regenera `database.types.ts` y `permissions.ts` tras cambiar la BD. Para cambios de código basta `tsc` y lint; `pnpm test` y `pnpm e2e` (levanta usuarios y datos de prueba, limpia al terminar) antes de cerrar.
- Docs de HeroUI v3: copia local en `node_modules/@heroui/react/docs/components/*.md` (el MCP falla por red). Con pnpm los symlinks no se leen por UNC: copiar con un script de WSL.
