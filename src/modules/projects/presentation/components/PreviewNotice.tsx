import type { ReactNode } from 'react'

/** Marco de una sección conceptual: deja claro que no hay datos reales ni se guarda nada. */
export function PreviewNotice({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted">{children}</p>
    </div>
  )
}
