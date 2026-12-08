import { Drawer } from '@heroui/react'
import type { ReactNode } from 'react'

interface FormDrawerProps {
  title: string
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  children: ReactNode
}

/**
 * Panel lateral de los formularios del módulo (réplica del de `clients`; ver `DrawerFormActions`). Modal, con botón
 * de cerrar visible, sin cierre por clic fuera ni arrastre: en un formulario (o ante una contraseña que se muestra
 * una sola vez) eso perdería lo capturado sin querer.
 */
export function FormDrawer({ title, isOpen, onOpenChange, children }: FormDrawerProps) {
  return (
    <Drawer.Backdrop isDismissable={false} isOpen={isOpen} onOpenChange={onOpenChange}>
      <Drawer.Content placement="right">
        <Drawer.Dialog className="sm:w-[28rem]" data-testid="form-drawer">
          <Drawer.CloseTrigger />
          <Drawer.Header>
            <Drawer.Heading>{title}</Drawer.Heading>
          </Drawer.Header>
          {children}
        </Drawer.Dialog>
      </Drawer.Content>
    </Drawer.Backdrop>
  )
}
