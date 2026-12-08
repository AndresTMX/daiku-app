import { Button, Chip, Popover } from '@heroui/react'
import { formatFileSize, formatUploadDate, type PreviewFile } from '../../domain/projectFilesPreview'

/** Botón «vN» que abre el historial de versiones (simulado) de un archivo. */
export function FileVersionsPopover({ file }: { file: PreviewFile }) {
  const current = file.versions[0]
  return (
    <Popover>
      <Button aria-label={`Ver historial de versiones de ${file.name}; versión actual v${current.version}`} size="sm" variant="tertiary">
        v{current.version}
      </Button>
      <Popover.Content className="w-80 max-w-[90vw]" placement="bottom end">
        <Popover.Dialog aria-label={`Versiones de ${file.name}`}>
          <Popover.Heading>Versiones</Popover.Heading>
          <p className="mt-1 truncate text-xs text-muted">{file.name}</p>
          <ol className="mt-3 flex flex-col divide-y divide-separator">
            {file.versions.map((version, index) => (
              <li key={version.version} className="flex items-start justify-between gap-3 py-2 text-sm">
                <span className="flex flex-col">
                  <span className="font-medium text-foreground">v{version.version}</span>
                  <span className="text-xs text-muted">{version.uploadedBy} · {formatUploadDate(version.uploadedAt)}</span>
                </span>
                <span className="flex flex-col items-end gap-1">
                  {index === 0 && <Chip size="sm" variant="soft">Vigente</Chip>}
                  <span className="text-xs tabular-nums text-muted">{formatFileSize(version.sizeBytes)}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-muted">Restaurar y descargar versiones: Próximamente.</p>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  )
}
