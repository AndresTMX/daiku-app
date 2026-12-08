#!/usr/bin/env bash
# E2E contra el stack local de Supabase. En la CI corre el job `e2e` (levanta daiku-db con Docker); en local, el stack propio.
# Requisitos: stack levantado en daiku-db (`supabase start -x imgproxy,vector,logflare`), `supabase` y `docker`
# en el PATH, `.env.local` (lo crea `scripts/sync-db.sh`) y Chromium de Playwright
# (`pnpm exec playwright install chromium`). Crea 3 cuentas de prueba SOLO en la BD local si no existen.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DB_REPO="${DB_REPO:-$ROOT/../daiku-db}"
PORT=5173
ARTIFACTS="$ROOT/e2e/.artifacts"
mkdir -p "$ARTIFACTS"

[ -f "$ROOT/.env.local" ] || { echo "Falta .env.local: corre scripts/sync-db.sh"; exit 1; }
eval "$(cd "$DB_REPO" && supabase status -o env | grep -E '^(API_URL|SECRET_KEY)=')"
case "$API_URL" in http://127.0.0.1:*|http://localhost:*) ;; *) echo "rechazado: API_URL no es local ($API_URL)"; exit 1 ;; esac

# Contraseñas de prueba: solo existen en la BD local y los valores no son secretos.
export E2E_ADMIN_EMAIL=e2e-admin@test.local E2E_ADMIN_PASSWORD='E2e-Admin-Test-1234'
export E2E_BASIC_EMAIL=e2e-basic@test.local E2E_BASIC_PASSWORD='E2e-Basic-Test-1234'
export E2E_VIEWER_EMAIL=e2e-viewer@test.local E2E_VIEWER_PASSWORD='E2e-Viewer-Test-1234'
export SHOTS_DIR="$ARTIFACTS"

# --- roles de prueba: sin permisos (e2e_basic) y solo branches:read (e2e_viewer)
docker exec -i supabase_db_daiku-db psql -U postgres -q <<'SQL'
insert into public.roles (name) values ('e2e_basic'), ('e2e_viewer') on conflict do nothing;
insert into public.role_permissions (role, module, action) values
  ('e2e_viewer', 'branches', 'read'),
  ('e2e_viewer', 'clients', 'read')
on conflict do nothing;
-- Clientes que dejó una corrida anterior (el borrado en cascada se lleva contactos, domicilios y comentarios).
delete from public.projects where client_id in (select id from public.clients where name like 'E2E %');
delete from public.clients where name like 'E2E %';
-- 120 clientes para recorrer varias páginas del scroll infinito (50 por página) y uno con acentos para la búsqueda.
insert into public.clients (kind, name)
  select 'individual', 'E2E Masivo ' || lpad(i::text, 3, '0') from generate_series(1, 120) as i;
insert into public.clients (kind, name) values ('company', 'E2E Ñandú Árbol');
-- Un contacto para probar la búsqueda por teléfono y correo (el search_text lo mantiene un trigger).
insert into public.client_contacts (client_id, name, phone, email)
  select id, 'Contacto E2E', '55 7777 1234', 'nandu.contacto@e2e.test' from public.clients where name = 'E2E Ñandú Árbol';
-- Un domicilio para que el alta de prospecto lo ofrezca como lugar del levantamiento.
insert into public.client_addresses (client_id, label, street, neighborhood, maps_url)
  select id, 'Obra', 'Calle Falsa 123', 'Colonia E2E', 'https://maps.app.goo.gl/E2eObra' from public.clients where name = 'E2E Ñandú Árbol';
SQL

H=(-H "apikey: $SECRET_KEY" -H "Authorization: Bearer $SECRET_KEY" -H 'Content-Type: application/json')
create_user() { # email password first_name last_name role
  local tmp code uid
  tmp="$(mktemp)"
  code="$(curl -s -o "$tmp" -w '%{http_code}' -X POST "$API_URL/auth/v1/admin/users" "${H[@]}" \
    -d "{\"email\":\"$1\",\"password\":\"$2\",\"email_confirm\":true}")"
  if [ "$code" = "200" ]; then
    uid="$(python3 -c 'import json,sys;print(json.load(open(sys.argv[1]))["id"])' "$tmp")"
    curl -s -o /dev/null -X POST "$API_URL/rest/v1/rpc/create_user_profile" "${H[@]}" \
      -d "{\"p_user_id\":\"$uid\",\"p_first_name\":\"$3\",\"p_last_name\":\"$4\",\"p_roles\":[\"$5\"]}"
  fi
  rm -f "$tmp"
}
create_user "$E2E_ADMIN_EMAIL"  "$E2E_ADMIN_PASSWORD"  Eva   Admin  admin
create_user "$E2E_BASIC_EMAIL"  "$E2E_BASIC_PASSWORD"  Beto  Basico e2e_basic
create_user "$E2E_VIEWER_EMAIL" "$E2E_VIEWER_PASSWORD" Vera  Viewer e2e_viewer

# El viewer necesita pertenecer a la sucursal: sin user_branches la RLS no le deja ver ninguna.
docker exec -i supabase_db_daiku-db psql -U postgres -q <<'SQL'
insert into public.user_branches (user_id, branch_id)
select u.id, b.id from auth.users u, public.branches b
where u.email = 'e2e-viewer@test.local' and b.code = 'punto-sao-paulo'
on conflict do nothing;
SQL

# --- servidor de desarrollo (se apaga al terminar)
cd "$ROOT"
# E2E_PREVIEW=1 prueba el build de producción (requiere `pnpm build` antes) en vez del servidor de desarrollo.
if [ "${E2E_PREVIEW:-}" = "1" ]; then VITE_CMD=preview; else VITE_CMD=dev; fi
"$ROOT/node_modules/.bin/vite" "$VITE_CMD" --port "$PORT" --strictPort >"$ARTIFACTS/vite.log" 2>&1 &
VITE_PID=$!
# Al terminar apaga vite y borra los clientes de prueba, para no dejar basura en la BD local.
cleanup() {
  kill "$VITE_PID" 2>/dev/null || true
  docker exec supabase_db_daiku-db psql -U postgres -q -c "delete from public.projects where client_id in (select id from public.clients where name like 'E2E %'); delete from public.clients where name like 'E2E %'" >/dev/null 2>&1 || true
}
trap cleanup EXIT
for _ in $(seq 1 60); do curl -s -o /dev/null "http://localhost:$PORT" && break; sleep 0.5; done

node "$ROOT/e2e/${E2E_SCRIPT:-auth.e2e.mjs}"
