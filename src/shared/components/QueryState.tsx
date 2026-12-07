import { Button, Spinner } from '@heroui/react'
import { FormMessage } from './FormMessage'

interface QueryStateProps {
  isLoading: boolean
  error?: { message?: string } | null
  /** Qué se estaba cargando, para el mensaje de error y la etiqueta del spinner (ej. «los contactos»). */
  what: string
  onRetry: () => void
}

/**
 * Estado de carga y error de una consulta. Devuelve `null` cuando hay datos: el padre pinta el contenido.
 * Úsalo así: `const state = <QueryState …/>`; si `isLoading || error`, muéstralo en lugar del contenido.
 */
export function QueryState({ isLoading, error, what, onRetry }: QueryStateProps) {
  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <Spinner aria-label={`Cargando ${what}`} />
      </div>
    )
  }
  if (error) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormMessage message={`No se pudo cargar ${what}: ${error.message ?? 'error desconocido'}`} status="danger" />
        <Button size="sm" variant="secondary" onPress={onRetry}>
          Reintentar
        </Button>
      </div>
    )
  }
  return null
}
