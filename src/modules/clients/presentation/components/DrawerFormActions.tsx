import { Button, Drawer, Spinner } from '@heroui/react'

interface DrawerFormActionsProps {
  isPending: boolean
  submitLabel?: string
  onCancel: () => void
}

/** Pie fijo de los formularios en drawer: el cuerpo se desplaza y estos botones siempre quedan a la vista. */
export function DrawerFormActions({ isPending, submitLabel = 'Guardar', onCancel }: DrawerFormActionsProps) {
  return (
    <Drawer.Footer>
      <Button variant="secondary" onPress={onCancel}>Cancelar</Button>
      <Button isPending={isPending} type="submit">
        {({ isPending: pending }) => (
          <>
            {pending ? <Spinner color="current" size="sm" /> : null}
            {submitLabel}
          </>
        )}
      </Button>
    </Drawer.Footer>
  )
}
