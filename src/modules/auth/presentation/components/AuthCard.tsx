import { Card } from '@heroui/react'
import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
}

/** Marco de las pantallas de acceso: tarjeta centrada, a pantalla completa y sin menú. */
export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <Card.Header>
          <Card.Title className="text-xl font-semibold">{title}</Card.Title>
          {description && <Card.Description>{description}</Card.Description>}
        </Card.Header>
        <Card.Content className="flex flex-col gap-4">{children}</Card.Content>
        {footer && <Card.Footer className="flex flex-col items-start gap-1 text-sm">{footer}</Card.Footer>}
      </Card>
    </main>
  )
}
