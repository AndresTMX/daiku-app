import { Button, ScrollShadow, Tooltip } from '@heroui/react'
import { useLocation } from 'react-router'
import { Logo } from '../../../shared/components/Logo'
import { IconCollapseMenu, IconExpandMenu } from '../../../shared/icons'
import type { NavItem } from '../../navigation'
import { SidebarCollapsedNav } from './SidebarCollapsedNav'
import { SidebarExpandedNav } from './SidebarExpandedNav'
import { SidebarUser } from './SidebarUser'

interface SidebarProps {
  /** Ítems ya filtrados por los permisos de la sesión. */
  items: NavItem[]
  collapsed: boolean
  /** Falso en pantallas estrechas, donde el menú siempre está contraído. */
  canToggle: boolean
  onToggle: () => void
  email?: string
  onSignOut: () => void
}

/**
 * Menú lateral estático: no se desplaza con el contenido. Dos modos:
 * - desplegado (w-64): enlaces y grupos con accordion;
 * - contraído (w-16): solo iconos; los grupos abren un dropdown al pasar el cursor.
 * El ancho se anima con una transición (el panel se desliza).
 */
export function Sidebar({ items, collapsed, canToggle, onToggle, email, onSignOut }: SidebarProps) {
  const { pathname } = useLocation()
  const toggleLabel = collapsed ? 'Expandir menú' : 'Contraer menú'

  return (
    <aside
      className={`flex h-full shrink-0 flex-col border-e border-separator bg-surface transition-[width] duration-200 ease-out motion-reduce:transition-none ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div
        className={`flex h-14 shrink-0 items-center ${collapsed ? 'justify-center' : 'justify-between ps-4 pe-2'}`}
      >
        {!collapsed && <Logo className="h-4 w-auto" />}
        {canToggle && (
          <Tooltip delay={0}>
            <Button isIconOnly aria-label={toggleLabel} size="sm" variant="ghost" onPress={onToggle}>
              {collapsed ? <IconExpandMenu className="size-5" /> : <IconCollapseMenu className="size-5" />}
            </Button>
            <Tooltip.Content placement="right">
              <p>{toggleLabel}</p>
            </Tooltip.Content>
          </Tooltip>
        )}
      </div>

      <ScrollShadow className="min-h-0 flex-1">
        <nav aria-label="Principal">
          {collapsed ? (
            <SidebarCollapsedNav items={items} pathname={pathname} />
          ) : (
            <SidebarExpandedNav items={items} pathname={pathname} />
          )}
        </nav>
      </ScrollShadow>

      <SidebarUser collapsed={collapsed} email={email} onSignOut={onSignOut} />
    </aside>
  )
}
