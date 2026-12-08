// Generado por scripts/sync-db.sh desde las tablas modules y actions de daiku-db. No editar a mano.
export const MODULES = ['branches', 'clients', 'projects', 'roles', 'users'] as const;
export const ACTIONS = ['manage', 'read'] as const;

export type Module = (typeof MODULES)[number];
export type Action = (typeof ACTIONS)[number];
