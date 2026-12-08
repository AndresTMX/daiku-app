import { Button, Dropdown, Label } from '@heroui/react'
import { IconDelete, IconDuplicate, IconEdit, IconMoreActions, type IconComponent } from '../../../../shared/icons'

const ACTIONS: { id: string; label: string; icon: IconComponent; danger?: boolean }[] = [
  { id: 'edit', label: 'Editar', icon: IconEdit },
  { id: 'duplicate', label: 'Duplicar', icon: IconDuplicate },
  { id: 'delete', label: 'Eliminar', icon: IconDelete, danger: true },
]

/** Menú de un mueble: todas las acciones son futuras, aparecen deshabilitadas y nada se modifica. */
export function FurnitureActionsMenu({ furnitureLabel }: { furnitureLabel: string }) {
  return (
    <Dropdown>
      <Button isIconOnly aria-label={`Acciones del mueble ${furnitureLabel}`} size="sm" variant="ghost">
        <IconMoreActions className="size-5" />
      </Button>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu aria-label={`Acciones del mueble ${furnitureLabel}`} disabledKeys={ACTIONS.map((action) => action.id)}>
          {ACTIONS.map((action) => (
            <Dropdown.Item key={action.id} id={action.id} textValue={action.label} variant={action.danger ? 'danger' : undefined}>
              <action.icon className="size-4 shrink-0" />
              <Label>{action.label}</Label>
              <span className="ms-auto ps-4 text-xs text-muted">Próximamente</span>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}
