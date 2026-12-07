import { useAuth } from '../../core/auth/useAuth'

/** Inicio provisional: se reemplaza con el tablero del primer módulo. */
export function HomePage() {
  const { user } = useAuth()
  return (
    <section>
      <h1 className="text-2xl font-semibold">Inicio</h1>
      <p className="mt-2 text-muted">Sesión iniciada como {user?.email}.</p>
    </section>
  )
}
