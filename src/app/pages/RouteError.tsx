import { Link } from '@heroui/react'
import { isRouteErrorResponse, useRouteError } from 'react-router'

interface RouteErrorProps {
  /** Verdadero en la raíz (sin layout); falso dentro del layout, donde ocupa solo el contenido. */
  fullScreen?: boolean
}

/** `errorElement`: respuestas de ruta (403 y 404 incluidos) y errores de render. */
export function RouteError({ fullScreen = false }: RouteErrorProps) {
  const error = useRouteError()
  const status = isRouteErrorResponse(error) ? error.status : null

  const title =
    status === 403 ? 'Sin acceso' : status === 404 ? 'Página no encontrada' : 'Algo salió mal'
  const detail =
    status === 403
      ? 'No tienes permiso para ver esta sección.'
      : isRouteErrorResponse(error)
        ? `${error.status} ${error.statusText}`
        : error instanceof Error
          ? error.message
          : 'Error desconocido'

  return (
    <section
      className={`flex flex-col items-center justify-center gap-3 p-6 text-center ${fullScreen ? 'min-h-dvh' : 'py-16'}`}
    >
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-muted">{detail}</p>
      <Link href="/">Volver al inicio</Link>
    </section>
  )
}
