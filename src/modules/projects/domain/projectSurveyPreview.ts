// Datos de ejemplo y reglas puras de la vista previa del Inventario del levantamiento. Nada viene de la BD.
// Modelo de referencia: catálogo `cabinet_modules` (código DK_<tipo>_<variante>_<medida>_<acabado>) y orden de producción.

export type CatalogLine = 'DAIKU' | 'PREMIUM'

export interface FurnitureDimensions {
  /** Centímetros. */
  height: number
  width: number
  depth: number
}

export interface FurnitureFinish {
  front?: string
  back?: string
  sides?: string
  top?: string
}

export interface FurnitureHardware {
  handle?: string
  hinge?: string
  slide?: string
  other?: string
}

export interface SurveyFurniture {
  /** Código del catálogo, p. ej. DK_ALA_2P_90_ESP. */
  code: string
  label: string
  line: CatalogLine
  dimensions: FurnitureDimensions
  quantity: number
  finish: FurnitureFinish
  hardware: FurnitureHardware
  note?: string
}

export interface SurveySpace {
  id: string
  name: string
  furniture: SurveyFurniture[]
}

export const SURVEY_SPACES: SurveySpace[] = [
  {
    id: 'cocina',
    name: 'Cocina',
    furniture: [
      {
        code: 'DK_ALA_2P_90_ESP', label: 'Alacena de 2 puertas', line: 'DAIKU', dimensions: { height: 70, width: 90, depth: 35 }, quantity: 3,
        finish: { front: 'Espresso', back: 'Beige siena', sides: 'Espresso', top: 'Espresso' }, hardware: { handle: 'Jaladera barra níquel', hinge: 'Bisagra cierre suave' },
      },
      {
        code: 'DK_GAB_TAR_120_ESP', label: 'Gabinete inferior para tarja', line: 'DAIKU', dimensions: { height: 85, width: 120, depth: 60 }, quantity: 1,
        finish: { front: 'Espresso', back: 'Beige siena', sides: 'Espresso', top: 'Cubierta de cuarzo' }, hardware: { handle: 'Jaladera barra níquel', hinge: 'Bisagra cierre suave', other: 'Bote de basura integrado' },
        note: 'Revisar posición de la tarja contra el plano hidráulico.',
      },
      {
        code: 'DK_TOR_HOR_60_NIQ', label: 'Torre de hornos', line: 'PREMIUM', dimensions: { height: 220, width: 60, depth: 60 }, quantity: 1,
        finish: { front: 'Níquel', back: 'Beige siena', sides: 'Níquel' }, hardware: { handle: 'Jaladera oculta (gola)', hinge: 'Bisagra cierre suave', slide: 'Corredera de extensión total' },
      },
      {
        code: 'DK_AJU_COR_30_ESP', label: 'Ajuste a cornisa', line: 'DAIKU', dimensions: { height: 30, width: 90, depth: 35 }, quantity: 4,
        finish: { front: 'Espresso', sides: 'Espresso' }, hardware: {},
      },
    ],
  },
  { id: 'iluminacion-cocina', name: 'Iluminación de cocina', furniture: [] },
  {
    id: 'comedor',
    name: 'Comedor',
    furniture: [
      {
        code: 'DK_CRE_3C_180_SIE', label: 'Credenza de comedor, 3 cajones', line: 'PREMIUM', dimensions: { height: 80, width: 180, depth: 45 }, quantity: 1,
        finish: { front: 'Beige siena', back: 'Beige siena', sides: 'Beige siena', top: 'Beige siena' }, hardware: { handle: 'Jaladera perfil', slide: 'Corredera de extensión total' },
      },
      {
        code: 'DK_VIT_2P_120_ESP', label: 'Vitrina de 2 puertas de cristal', line: 'PREMIUM', dimensions: { height: 200, width: 120, depth: 40 }, quantity: 1,
        finish: { front: 'Cristal y espresso', back: 'Espresso', sides: 'Espresso' }, hardware: { hinge: 'Bisagra de cristal', other: 'LED con perfil y apagador' },
        note: 'Cristal templado de 6 mm.',
      },
    ],
  },
  {
    id: 'credenza-tv',
    name: 'Credenza TV',
    furniture: [
      {
        code: 'DK_CRE_TV_2P_200_ESP', label: 'Credenza para TV, 2 puertas y 2 cajones', line: 'DAIKU', dimensions: { height: 55, width: 200, depth: 45 }, quantity: 1,
        finish: { front: 'Espresso', back: 'Beige siena', sides: 'Espresso', top: 'Espresso' }, hardware: { handle: 'Jaladera barra níquel', hinge: 'Bisagra cierre suave', slide: 'Corredera telescópica' },
        note: 'Pasacables en el fondo para la pantalla.',
      },
      {
        code: 'DK_REP_FLO_120_ESP', label: 'Repisa flotante', line: 'DAIKU', dimensions: { height: 4, width: 120, depth: 25 }, quantity: 2,
        finish: { front: 'Espresso', top: 'Espresso' }, hardware: { other: 'Soporte oculto' },
      },
    ],
  },
  {
    id: 'escritorio',
    name: 'Escritorio',
    furniture: [
      {
        code: 'DK_ESC_REC_160_SIE', label: 'Escritorio recto con cajonera', line: 'DAIKU', dimensions: { height: 75, width: 160, depth: 60 }, quantity: 1,
        finish: { front: 'Beige siena', back: 'Beige siena', sides: 'Beige siena', top: 'Espresso 30 mm' }, hardware: { handle: 'Jaladera barra níquel', slide: 'Corredera de extensión total' },
      },
    ],
  },
]

/** «220 × 180 × 60 cm» (alto × ancho × fondo). Los decimales se muestran con coma; los enteros, sin ella. */
export function formatDimensions({ height, width, depth }: FurnitureDimensions): string {
  const n = (value: number) => (Number.isInteger(value) ? String(value) : value.toFixed(1).replace('.', ','))
  return `${n(height)} × ${n(width)} × ${n(depth)} cm`
}

/** Total de piezas de un espacio (suma de cantidades). */
export const countPieces = (space: SurveySpace): number => space.furniture.reduce((sum, item) => sum + item.quantity, 0)

/** «3 muebles · 9 piezas», o «Sin muebles». */
export function summarizeSpace(space: SurveySpace): string {
  const count = space.furniture.length
  if (count === 0) return 'Sin muebles'
  const pieces = countPieces(space)
  return `${count} ${count === 1 ? 'mueble' : 'muebles'} · ${pieces} ${pieces === 1 ? 'pieza' : 'piezas'}`
}

export const FINISH_LABELS: Record<keyof FurnitureFinish, string> = { front: 'Frente', back: 'Fondo', sides: 'Costados', top: 'Cubierta' }
export const HARDWARE_LABELS: Record<keyof FurnitureHardware, string> = { handle: 'Jaladera', hinge: 'Bisagra', slide: 'Corredera', other: 'Otros' }

/** Pares etiqueta/valor de los campos presentes, en orden fijo; omite los vacíos. */
export function listFields<T extends object>(values: T, labels: Record<keyof T, string>): { label: string; value: string }[] {
  return (Object.keys(labels) as (keyof T)[]).flatMap((key) => {
    const value = values[key] as string | undefined
    return value ? [{ label: labels[key], value }] : []
  })
}
