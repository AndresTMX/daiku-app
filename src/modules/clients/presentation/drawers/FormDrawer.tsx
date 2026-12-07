import { Drawer } from '@heroui/react'
import type { ReactNode } from 'react'

interface FormDrawerProps {
  title: string
  isOpen: boolean
  onOpenChange: (isOpen: boolean) => void
  /** Un `<Form>` con `Drawer.Body` (campos, con scroll) y `DrawerFormActions` (pie fijo). */
  children: ReactNode
}

/**
 * Panel lateral para los formularios del módulo; el padre controla la apertura y no hay fetch aquí.
 * Es modal (foco atrapado, Esc y botón de cerrar). No se cierra con un clic fuera ni arrastrando: en un
 * formulario eso perdería lo capturado sin querer.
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
