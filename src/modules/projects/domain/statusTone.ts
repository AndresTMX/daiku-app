/**
 * Color de cada estatus de proyecto. Una sola fuente para el chip de las tablas/encabezados y para las barras del tablero.
 * Las clases son literales completos para que Tailwind las detecte; no armar nombres con interpolación.
 */
export interface StatusTone {
  /** Chip suave: fondo translúcido y texto legible en claro y oscuro. */
  chip: string
  /** Relleno sólido (barras, puntos). */
  fill: string
}

const tone = (chip: string, fill: string): StatusTone => ({ chip, fill })

const NEUTRAL = tone('bg-zinc-500/15 text-zinc-700 dark:text-zinc-300', 'bg-zinc-500')

const TONES: Record<string, StatusTone> = {
  new: tone('bg-slate-500/15 text-slate-700 dark:text-slate-300', 'bg-slate-500'),
  visit_scheduled: tone('bg-sky-500/15 text-sky-700 dark:text-sky-300', 'bg-sky-500'),
  visited: tone('bg-violet-500/15 text-violet-700 dark:text-violet-300', 'bg-violet-500'),
  quoted: tone('bg-amber-500/15 text-amber-800 dark:text-amber-300', 'bg-amber-500'),
  accepted: tone('bg-teal-500/15 text-teal-700 dark:text-teal-300', 'bg-teal-500'),
  in_progress: tone('bg-orange-500/15 text-orange-700 dark:text-orange-300', 'bg-orange-500'),
  completed: tone('bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', 'bg-emerald-500'),
  lost: tone('bg-rose-500/15 text-rose-700 dark:text-rose-300', 'bg-rose-500'),
  cancelled: tone('bg-zinc-500/15 text-zinc-700 dark:text-zinc-300', 'bg-zinc-400'),
}

/** Tono de un estatus por su código; los códigos desconocidos (catálogo más nuevo que la app) salen neutros. */
export const statusTone = (code: string): StatusTone => TONES[code] ?? NEUTRAL
