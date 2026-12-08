// Datos de ejemplo y reglas puras de la vista previa de Archivos. Nada de esto viene de Storage ni de la BD.

export type FileKind = 'pdf' | 'image' | 'sheet' | 'plan' | 'text' | 'other'

export interface PreviewFolder {
  id: string
  name: string
  /** `null` = raíz del proyecto. */
  parentId: string | null
}

export interface PreviewFileVersion {
  version: number
  uploadedBy: string
  uploadedAt: string
  sizeBytes: number
}

export interface PreviewFile {
  id: string
  name: string
  folderId: string
  kind: FileKind
  /** De la más reciente a la más antigua; la primera es la versión vigente. */
  versions: PreviewFileVersion[]
}

const v = (version: number, uploadedBy: string, uploadedAt: string, sizeBytes: number): PreviewFileVersion => ({ version, uploadedBy, uploadedAt, sizeBytes })

export const PREVIEW_FOLDERS: PreviewFolder[] = [
  { id: 'levantamiento', name: 'Levantamiento', parentId: null },
  { id: 'fotos', name: 'Fotos', parentId: null },
  { id: 'planos', name: 'Planos', parentId: null },
  { id: 'planos-revisiones', name: 'Revisiones', parentId: 'planos' },
  { id: 'cotizaciones', name: 'Cotizaciones', parentId: null },
  { id: 'contratos', name: 'Contratos', parentId: null },
]

export const PREVIEW_FILES: PreviewFile[] = [
  { id: 'f1', name: 'Medidas de la sala.xlsx', folderId: 'levantamiento', kind: 'sheet', versions: [v(2, 'Laura Méndez', '2026-03-12T16:20:00Z', 48_200), v(1, 'Laura Méndez', '2026-03-10T15:05:00Z', 45_900)] },
  { id: 'f2', name: 'Notas de la visita.pdf', folderId: 'levantamiento', kind: 'pdf', versions: [v(1, 'Carlos Ortega', '2026-03-10T18:40:00Z', 312_000)] },
  { id: 'f3', name: 'Fachada principal.jpg', folderId: 'fotos', kind: 'image', versions: [v(1, 'Laura Méndez', '2026-03-10T15:30:00Z', 2_480_000)] },
  { id: 'f4', name: 'Cocina antes de la obra.jpg', folderId: 'fotos', kind: 'image', versions: [v(1, 'Carlos Ortega', '2026-03-10T15:42:00Z', 3_120_000)] },
  { id: 'f5', name: 'Baño de visitas.png', folderId: 'fotos', kind: 'image', versions: [v(1, 'Carlos Ortega', '2026-03-10T15:50:00Z', 1_870_000)] },
  { id: 'f6', name: 'Planta general.dwg', folderId: 'planos', kind: 'plan', versions: [v(3, 'Jorge Ríos', '2026-03-20T14:10:00Z', 5_640_000), v(2, 'Jorge Ríos', '2026-03-16T19:00:00Z', 5_410_000), v(1, 'Laura Méndez', '2026-03-13T17:25:00Z', 4_980_000)] },
  { id: 'f7', name: 'Corte A-A.pdf', folderId: 'planos', kind: 'pdf', versions: [v(1, 'Jorge Ríos', '2026-03-17T16:00:00Z', 980_000)] },
  { id: 'f8', name: 'Planta general (observaciones).pdf', folderId: 'planos-revisiones', kind: 'pdf', versions: [v(2, 'Ana Torres', '2026-03-24T20:15:00Z', 1_240_000), v(1, 'Ana Torres', '2026-03-22T21:30:00Z', 1_190_000)] },
  { id: 'f9', name: 'Cotización 1.pdf', folderId: 'cotizaciones', kind: 'pdf', versions: [v(2, 'Ana Torres', '2026-03-26T17:45:00Z', 420_000), v(1, 'Ana Torres', '2026-03-25T16:10:00Z', 405_000)] },
  { id: 'f10', name: 'Contrato de obra.pdf', folderId: 'contratos', kind: 'pdf', versions: [v(1, 'Jorge Ríos', '2026-04-02T15:00:00Z', 760_000)] },
  { id: 'f11', name: 'Anexo de alcances.txt', folderId: 'contratos', kind: 'text', versions: [v(1, 'Jorge Ríos', '2026-04-02T15:20:00Z', 6_400)] },
]

/** Minúsculas y sin acentos, para buscar «camara» y encontrar «Cámara». */
export const normalizeText = (value: string): string => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/** Versión vigente (la más reciente) de un archivo. */
export const currentVersion = (file: PreviewFile): PreviewFileVersion => file.versions[0]

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  const mb = kb / 1024
  return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`
}

export const formatUploadDate = (iso: string): string => new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone: 'America/Mexico_City' }).format(new Date(iso))

export const folderById = (id: string, folders: PreviewFolder[] = PREVIEW_FOLDERS): PreviewFolder | undefined => folders.find((folder) => folder.id === id)

/** Carpetas y archivos directos de una carpeta (`null` = raíz). */
export function listFolder(folderId: string | null, folders: PreviewFolder[] = PREVIEW_FOLDERS, files: PreviewFile[] = PREVIEW_FILES) {
  return {
    folders: folders.filter((folder) => folder.parentId === folderId),
    files: files.filter((file) => file.folderId === folderId),
  }
}

/** Cadena de carpetas desde la raíz hasta `folderId` (vacía en la raíz o si el id no existe). */
export function folderTrail(folderId: string | null, folders: PreviewFolder[] = PREVIEW_FOLDERS): PreviewFolder[] {
  const trail: PreviewFolder[] = []
  let current = folderId === null ? undefined : folderById(folderId, folders)
  while (current && trail.length <= folders.length) {
    trail.unshift(current)
    current = current.parentId === null ? undefined : folderById(current.parentId, folders)
  }
  return trail
}

/** Ruta legible de una carpeta: «Planos / Revisiones». */
export const folderPathLabel = (folderId: string, folders: PreviewFolder[] = PREVIEW_FOLDERS): string => folderTrail(folderId, folders).map((folder) => folder.name).join(' / ')

/** Número de archivos dentro de una carpeta, incluidas sus subcarpetas. */
export function countFiles(folderId: string, folders: PreviewFolder[] = PREVIEW_FOLDERS, files: PreviewFile[] = PREVIEW_FILES): number {
  const direct = files.filter((file) => file.folderId === folderId).length
  return folders.filter((folder) => folder.parentId === folderId).reduce((sum, child) => sum + countFiles(child.id, folders, files), direct)
}

/** Búsqueda por nombre en todo el proyecto (como Drive: ignora la carpeta actual). Vacía = sin búsqueda. */
export function searchEntries(query: string, folders: PreviewFolder[] = PREVIEW_FOLDERS, files: PreviewFile[] = PREVIEW_FILES) {
  const needle = normalizeText(query)
  if (!needle) return null
  return {
    folders: folders.filter((folder) => normalizeText(folder.name).includes(needle)),
    files: files.filter((file) => normalizeText(file.name).includes(needle)),
  }
}
