#!/usr/bin/env bash
# Regenera lo que el frontend deriva de la BD local: database.types.ts y permissions.ts; y crea .env.local si falta.
# Correr tras cada migración de daiku-db. Requiere el stack local levantado en ese repo (`supabase start`).
set -euo pipefail

DB_DIR=${DB_DIR:-/home/andres/daiku-db}
cd "$(dirname "$0")/.."
db() { docker exec supabase_db_daiku-db psql -U postgres -d postgres -Atc "$1"; }

mkdir -p src/core/supabase src/core/auth

# Tipos: se escriben en un temporal para que un fallo de la CLI no deje el archivo vacío.
tmp=$(mktemp)
(cd "$DB_DIR" && supabase gen types typescript) > "$tmp"
mv "$tmp" src/core/supabase/database.types.ts

# Los nombres de permisos salen de las tablas del catálogo: un permiso inexistente no compila.
modules=$(db "select string_agg(quote_literal(name), ', ' order by name) from public.modules")
actions=$(db "select string_agg(quote_literal(name), ', ' order by name) from public.actions")
cat > src/core/auth/permissions.ts <<EOF
// Generado por scripts/sync-db.sh desde las tablas modules y actions de daiku-db. No editar a mano.
export const MODULES = [$modules] as const;
export const ACTIONS = [$actions] as const;

export type Module = (typeof MODULES)[number];
export type Action = (typeof ACTIONS)[number];
EOF

if [ ! -f .env.local ]; then
  eval "$(cd "$DB_DIR" && supabase status -o env | grep -E '^(API_URL|PUBLISHABLE_KEY)=')"
  printf 'VITE_SUPABASE_URL=%s\nVITE_SUPABASE_PUBLISHABLE_KEY=%s\n' "$API_URL" "$PUBLISHABLE_KEY" > .env.local
  echo "creado: .env.local (valores del stack local)"
fi

echo "generado: src/core/supabase/database.types.ts, src/core/auth/permissions.ts"
