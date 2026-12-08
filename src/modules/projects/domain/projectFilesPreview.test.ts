import { describe, expect, it } from 'vitest'
import { countFiles, currentVersion, folderPathLabel, folderTrail, formatFileSize, listFolder, normalizeText, PREVIEW_FILES, searchEntries } from './projectFilesPreview'

describe('normalizeText', () => {
  it('quita acentos y mayúsculas', () => expect(normalizeText('  CÁMARA Baño ')).toBe('camara bano'))
})

describe('formatFileSize', () => {
  it('usa B, KB y MB', () => {
    expect(formatFileSize(512)).toBe('512 B')
    expect(formatFileSize(48_200)).toBe('47 KB')
    expect(formatFileSize(2_480_000)).toBe('2.4 MB')
    expect(formatFileSize(25_000_000)).toBe('24 MB')
  })
})

describe('listFolder', () => {
  it('la raíz solo tiene carpetas de primer nivel', () => {
    const root = listFolder(null)
    expect(root.files).toEqual([])
    expect(root.folders.map((folder) => folder.name)).toEqual(['Levantamiento', 'Fotos', 'Planos', 'Cotizaciones', 'Contratos'])
  })

  it('una carpeta trae sus subcarpetas y archivos directos', () => {
    const planos = listFolder('planos')
    expect(planos.folders.map((folder) => folder.id)).toEqual(['planos-revisiones'])
    expect(planos.files.map((file) => file.id)).toEqual(['f6', 'f7'])
  })
})

describe('folderTrail', () => {
  it('es vacía en la raíz o con un id desconocido', () => {
    expect(folderTrail(null)).toEqual([])
    expect(folderTrail('nada')).toEqual([])
  })
  it('va de la raíz a la carpeta', () => {
    expect(folderTrail('planos-revisiones').map((folder) => folder.id)).toEqual(['planos', 'planos-revisiones'])
    expect(folderPathLabel('planos-revisiones')).toBe('Planos / Revisiones')
  })
})

describe('countFiles', () => {
  it('incluye subcarpetas', () => expect(countFiles('planos')).toBe(3))
})

describe('searchEntries', () => {
  it('sin texto no hay búsqueda', () => expect(searchEntries('   ')).toBeNull())
  it('ignora acentos y busca en todo el proyecto', () => {
    expect(searchEntries('BANO')?.files.map((file) => file.id)).toEqual(['f5'])
    expect(searchEntries('planta')?.files.map((file) => file.id)).toEqual(['f6', 'f8'])
  })
  it('también encuentra carpetas', () => expect(searchEntries('revis')?.folders.map((folder) => folder.id)).toEqual(['planos-revisiones']))
  it('sin coincidencias devuelve listas vacías', () => expect(searchEntries('zzz')).toEqual({ folders: [], files: [] }))
})

describe('datos de ejemplo', () => {
  it('la versión vigente es la mayor y cada historial va de la más reciente a la más antigua', () => {
    for (const file of PREVIEW_FILES) {
      const numbers = file.versions.map((version) => version.version)
      expect(numbers).toEqual([...numbers].sort((a, b) => b - a))
      expect(currentVersion(file).version).toBe(numbers[0])
    }
  })
})
