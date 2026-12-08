import { Chip } from '@heroui/react'
import { PreviewNotice } from '../components/PreviewNotice'

/** Datos de ejemplo genéricos: no vienen de la BD ni se guardan. */
const SAMPLE_LINES = [
  { concept: 'Concepto de ejemplo A', quantity: 1, amount: 12_000 },
  { concept: 'Concepto de ejemplo B', quantity: 2, amount: 8_500 },
  { concept: 'Concepto de ejemplo C', quantity: 1, amount: 4_200 },
]

const money = (value: number) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value)

/** Maqueta de la cotización: así se verá cuando exista el módulo de cotizaciones (`quotes.project_id`). */
export function ProjectQuotePreview() {
  const total = SAMPLE_LINES.reduce((sum, line) => sum + line.amount, 0)
  return (
    <PreviewNotice>
      Vista previa conceptual: las cotizaciones llegarán con su propio módulo. Los conceptos y los importes son de ejemplo y no se guardan.
      <span className="mt-4 flex flex-col gap-3 text-foreground" aria-hidden="true">
        <span className="flex items-center justify-between">
          <span className="font-medium">Cotización 1</span>
          <Chip size="sm" variant="soft">Borrador</Chip>
        </span>
        {SAMPLE_LINES.map((line) => (
          <span key={line.concept} className="flex items-center justify-between border-b border-separator py-2 text-sm">
            <span>{line.concept}</span>
            <span className="tabular-nums">{line.quantity} × {money(line.amount)}</span>
          </span>
        ))}
        <span className="flex items-center justify-between text-sm font-medium">
          <span>Total</span>
          <span className="tabular-nums">{money(total)}</span>
        </span>
        <span className="text-xs text-muted">Al aceptarla se pedirá el anticipo y el proyecto dejará de ser prospecto.</span>
      </span>
    </PreviewNotice>
  )
}
