import { useMemo } from 'react'
import { Outlet } from 'react-router'
import type { PermissionKey } from '../../core/auth/access'
import { useMyPermissionsQuery } from '../../core/auth/permissionsApi'
import { useAuth } from '../../core/auth/useAuth'
import { filterNavigation, navigation } from '../navigation'
import { Sidebar } from './sidebar/Sidebar'
import { useIsNarrowViewport } from './sidebar/useIsNarrowViewport'
import { useSidebarCollapsed } from './sidebar/useSidebarCollapsed'

const NO_PERMISSIONS: readonly PermissionKey[] = []

/**
 * Shell de la app autenticada. La ventana no se desplaza: el menú lateral queda fijo y solo el
 * contenedor central tiene scroll. El contenido se centra y llega a 1200 px como máximo, con padding responsivo.
 * El menú muestra solo lo que `my_permissions()` permite (el `loader` de la ruta ya dejó los permisos en caché).
 */
export function AppLayout() {
  const { collapsed, toggle } = useSidebarCollapsed()
  const narrow = useIsNarrowViewport()
  const { user, signOut } = useAuth()
  const { data: granted = NO_PERMISSIONS } = useMyPermissionsQuery()
  const items = useMemo(() => filterNavigation(navigation, granted), [granted])

  return (
    <div className="flex h-dvh overflow-hidden bg-background text-foreground">
      <Sidebar
        canToggle={!narrow}
        collapsed={collapsed || narrow}
        email={user?.email}
        items={items}
        onSignOut={signOut}
        onToggle={toggle}
      />
      <main className="relative min-w-0 flex-1 overflow-y-auto">
        <div className="p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1200px]" data-testid="page-container">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  )
}
