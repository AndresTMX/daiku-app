import { Card } from '@heroui/react'
import type { ReactNode } from 'react'

export function Step({ number, title, children }: { number: number; title: string; children: ReactNode }) {
  return (
    <Card className="gap-5 p-5 sm:p-8">
      <Card.Header>
        <Card.Title>
          {number}. {title}
        </Card.Title>
      </Card.Header>
      <Card.Content className="flex flex-col gap-6">{children}</Card.Content>
    </Card>
  )
}

/** Subtítulo dentro de un paso: agrupa campos que responden a una misma pregunta (cuándo, quién, dónde). */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium uppercase tracking-wide text-muted">{title}</h3>
      {children}
    </div>
  )
}
