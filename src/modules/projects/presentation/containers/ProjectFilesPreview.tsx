import { SearchField } from '@heroui/react'
import { useMemo, useState } from 'react'
import { IconChevronRight, IconFile, IconFileImage, IconFilePdf, IconFilePlan, IconFileSheet, IconFileText, IconFolder, type IconComponent } from '../../../../shared/icons'
import {
  countFiles,
  currentVersion,
  folderPathLabel,
  folderTrail,
  formatFileSize,
  formatUploadDate,
  listFolder,
  searchEntries,
  type FileKind,
  type PreviewFile,
  type PreviewFolder,
} from '../../domain/projectFilesPreview'
import { FileVersionsPopover } from '../components/FileVersionsPopover'
import { FolderActionsMenu } from '../components/FolderActionsMenu'
import { PreviewNotice } from '../components/PreviewNotice'

const KIND_ICONS: Record<FileKind, { icon: IconComponent; label: string; color: string }> = {
  pdf: { icon: IconFilePdf, label: 'PDF', color: 'text-danger' },
  image: { icon: IconFileImage, label: 'Imagen', color: 'text-success' },
  sheet: { icon: IconFileSheet, label: 'Hoja de cálculo', color: 'text-success' },
  plan: { icon: IconFilePlan, label: 'Plano', color: 'text-accent' },
  text: { icon: IconFileText, label: 'Texto', color: 'text-muted' },
  other: { icon: IconFile, label: 'Archivo', color: 'text-muted' },
}

function Breadcrumb({ trail, onNavigate }: { trail: PreviewFolder[]; onNavigate: (folderId: string | null) => void }) {
  const crumb = 'rounded px-1 py-0.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-focus'
  return (
    <nav aria-label="Ubicación en Archivos">
      <ol className="flex flex-wrap items-center gap-1">
        <li className="flex items-center gap-1">
          {trail.length === 0 ? (
            <span aria-current="page" className={`${crumb} font-medium text-foreground`}>Archivos</span>
          ) : (
            <button className={`${crumb} text-accent hover:underline`} type="button" onClick={() => onNavigate(null)}>Archivos</button>
          )}
        </li>
        {trail.map((folder, index) => {
          const isLast = index === trail.length - 1
          return (
            <li key={folder.id} className="flex items-center gap-1">
              <IconChevronRight aria-hidden="true" className="size-4 text-muted" />
              {isLast ? (
                <span aria-current="page" className={`${crumb} font-medium text-foreground`}>{folder.name}</span>
              ) : (
                <button className={`${crumb} text-accent hover:underline`} type="button" onClick={() => onNavigate(folder.id)}>{folder.name}</button>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function FolderCard({ folder, onOpen }: { folder: PreviewFolder; onOpen: (folderId: string) => void }) {
  const total = countFiles(folder.id)
  return (
    <li className="flex items-center gap-1 rounded-xl border border-border bg-surface pe-1 transition-colors hover:bg-default">
      <button
        aria-label={`Abrir carpeta ${folder.name}, ${total} ${total === 1 ? 'archivo' : 'archivos'}`}
        className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-focus"
        type="button"
        onClick={() => onOpen(folder.id)}
      >
        <IconFolder aria-hidden="true" className="size-7 shrink-0 text-muted" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium text-foreground">{folder.name}</span>
          <span className="text-xs text-muted">{total} {total === 1 ? 'archivo' : 'archivos'}</span>
        </span>
      </button>
      <FolderActionsMenu folderName={folder.name} onOpen={() => onOpen(folder.id)} />
    </li>
  )
}

function FilesTable({ files, showLocation }: { files: PreviewFile[]; showLocation: boolean }) {
  const head = 'px-3 py-2 text-start text-xs font-medium uppercase text-muted'
  const cell = 'px-3 py-2 align-middle text-sm'
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table aria-label="Archivos" className="w-full min-w-[640px] border-collapse">
        <thead className="border-b border-separator bg-default/50">
          <tr>
            <th className={head} scope="col">Nombre</th>
            <th className={head} scope="col">Subido por</th>
            <th className={head} scope="col">Fecha de subida</th>
            <th className={`${head} text-end`} scope="col">Tamaño</th>
            <th className={`${head} text-end`} scope="col">Versión</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-separator">
          {files.map((file) => {
            const current = currentVersion(file)
            const kind = KIND_ICONS[file.kind]
            return (
              <tr key={file.id}>
                <th className={`${cell} text-start font-normal`} scope="row">
                  <span className="flex items-center gap-3">
                    <kind.icon aria-label={kind.label} className={`size-5 shrink-0 ${kind.color}`} role="img" />
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate font-medium text-foreground">{file.name}</span>
                      {showLocation && <span className="truncate text-xs text-muted">en {folderPathLabel(file.folderId)}</span>}
                    </span>
                  </span>
                </th>
                <td className={cell}>{current.uploadedBy}</td>
                <td className={`${cell} whitespace-nowrap`}>{formatUploadDate(current.uploadedAt)}</td>
                <td className={`${cell} whitespace-nowrap text-end tabular-nums`}>{formatFileSize(current.sizeBytes)}</td>
                <td className={`${cell} text-end`}><FileVersionsPopover file={file} /></td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Maqueta de archivos al estilo de un explorador: buscador, carpetas con menú, tabla con versiones y migas de pan.
 * Todo es local y de ejemplo: la carga (Storage) llegará en un paso posterior, con el proyecto ya creado.
 */
export function ProjectFilesPreview() {
  const [folderId, setFolderId] = useState<string | null>(null)
  const [query, setQuery] = useState('')

  const results = useMemo(() => searchEntries(query), [query])
  const content = useMemo(() => results ?? listFolder(folderId), [results, folderId])
  const trail = useMemo(() => folderTrail(folderId), [folderId])
  const isSearching = results !== null
  const isEmpty = content.folders.length === 0 && content.files.length === 0

  const open = (id: string | null) => {
    setFolderId(id)
    setQuery('')
  }

  return (
    <div className="flex flex-col gap-4">
      <PreviewNotice>
        Vista previa conceptual: aquí se subirán los archivos del proyecto, organizados en carpetas y con historial de versiones. Todavía no se puede cargar nada; los nombres, personas y fechas son de ejemplo.
      </PreviewNotice>

      <SearchField aria-label="Buscar archivos y carpetas" className="max-w-md" maxLength={100} value={query} onChange={setQuery}>
        <SearchField.Group>
          <SearchField.SearchIcon />
          <SearchField.Input placeholder="Buscar por nombre" />
          <SearchField.ClearButton />
        </SearchField.Group>
      </SearchField>

      {isSearching ? (
        <p aria-live="polite" className="text-sm text-muted">
          {isEmpty ? 'Sin resultados' : `${content.folders.length + content.files.length} ${content.folders.length + content.files.length === 1 ? 'resultado' : 'resultados'}`} para «{query.trim()}»
        </p>
      ) : (
        <Breadcrumb trail={trail} onNavigate={open} />
      )}

      {isEmpty && (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border px-4 py-12 text-center">
          <IconFolder aria-hidden="true" className="size-10 text-muted" />
          <p className="font-medium text-foreground">{isSearching ? 'No encontramos nada con ese nombre' : 'Esta carpeta está vacía'}</p>
          <p className="text-sm text-muted">
            {isSearching ? 'Revisa la ortografía o prueba con otra palabra.' : 'Aquí aparecerán los archivos que se suban a esta carpeta.'}
          </p>
        </div>
      )}

      {content.folders.length > 0 && (
        <section aria-labelledby="files-folders-title" className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-muted" id="files-folders-title">Carpetas</h2>
          <ul aria-label="Carpetas" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {content.folders.map((folder) => (
              <FolderCard key={folder.id} folder={folder} onOpen={open} />
            ))}
          </ul>
        </section>
      )}

      {content.files.length > 0 && (
        <section aria-labelledby="files-list-title" className="flex flex-col gap-2">
          <h2 className="text-sm font-medium text-muted" id="files-list-title">Archivos</h2>
          <FilesTable files={content.files} showLocation={isSearching} />
        </section>
      )}
    </div>
  )
}
