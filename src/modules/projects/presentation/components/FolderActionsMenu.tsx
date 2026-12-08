import { Button, Dropdown, Label } from '@heroui/react'
import { IconDelete, IconDownload, IconFolderOpen, IconFolderPlus, IconHistory, IconMoreActions, IconRename, IconUpload, type IconComponent } from '../../../../shared/icons'

interface FolderAction {
  id: string
  label: string
  icon: IconComponent
  /** Solo «Abrir» hace algo en la maqueta; el resto son funciones futuras. */
  soon?: boolean
  danger?: boolean
}

const ACTIONS: FolderAction[] = [
  { id: 'open', label: 'Abrir', icon: IconFolderOpen },
  { id: 'upload', label: 'Subir archivo', icon: IconUpload, soon: true },
  { id: 'new-folder', label: 'Nueva carpeta', icon: IconFolderPlus, soon: true },
  { id: 'rename', label: 'Renombrar', icon: IconRename, soon: true },
  { id: 'download', label: 'Descargar', icon: IconDownload, soon: true },
  { id: 'versions', label: 'Ver versiones', icon: IconHistory, soon: true },
  { id: 'delete', label: 'Eliminar', icon: IconDelete, soon: true, danger: true },
]

interface FolderActionsMenuProps {
  folderName: string
  onOpen: () => void
}

/** Menú de una carpeta: las funciones futuras aparecen deshabilitadas con «Próximamente». Nada se modifica. */
export function FolderActionsMenu({ folderName, onOpen }: FolderActionsMenuProps) {
  return (
    <Dropdown>
      <Button isIconOnly aria-label={`Acciones de la carpeta ${folderName}`} size="sm" variant="ghost">
        <IconMoreActions className="size-5" />
      </Button>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu
          aria-label={`Acciones de la carpeta ${folderName}`}
          disabledKeys={ACTIONS.filter((action) => action.soon).map((action) => action.id)}
          onAction={(key) => {
            if (key === 'open') onOpen()
          }}
        >
          {ACTIONS.map((action) => (
            <Dropdown.Item key={action.id} id={action.id} textValue={action.label} variant={action.danger ? 'danger' : undefined}>
              <action.icon className="size-4 shrink-0" />
              <Label>{action.label}</Label>
              {action.soon && <span className="ms-auto ps-4 text-xs text-muted">Próximamente</span>}
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  )
}
