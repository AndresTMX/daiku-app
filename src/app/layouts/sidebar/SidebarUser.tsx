import { Button, Tooltip } from '@heroui/react'
import { IconSignOut } from '../../../shared/icons'

interface SidebarUserProps {
  email?: string
  collapsed: boolean
  onSignOut: () => void
}

/** Pie del menú: quién tiene la sesión y cómo cerrarla. Contraído, queda solo el icono con tooltip. */
export function SidebarUser({ email, collapsed, onSignOut }: SidebarUserProps) {
  const signOutButton = (
    <Button isIconOnly aria-label="Cerrar sesión" size="sm" variant="ghost" onPress={onSignOut}>
      <IconSignOut className="size-5" />
    </Button>
  )

  if (collapsed) {
    return (
      <div className="flex shrink-0 justify-center border-t border-separator p-2">
        <Tooltip delay={0}>
          {signOutButton}
          <Tooltip.Content placement="right">
            <p>{email ? `Cerrar sesión (${email})` : 'Cerrar sesión'}</p>
          </Tooltip.Content>
        </Tooltip>
      </div>
    )
  }

  return (
    <div className="flex shrink-0 items-center gap-2 border-t border-separator p-2 ps-4">
      <span className="min-w-0 flex-1 truncate text-sm text-muted" title={email}>
        {email}
      </span>
      {signOutButton}
    </div>
  )
}
