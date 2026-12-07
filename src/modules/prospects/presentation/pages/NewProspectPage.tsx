import { Link } from 'react-router'
import { NewProspectForm } from '../containers/NewProspectForm'

export function NewProspectPage() {
  return (
    <section className="flex flex-col gap-4">
      <header>
        <Link className="text-sm text-muted underline-offset-2 hover:underline" to="/">
          ← Inicio
        </Link>
        <h1 className="mt-1 text-2xl font-semibold">Nuevo prospecto</h1>
        <p className="mt-1 text-muted">Elige o crea al cliente, agenda el levantamiento y captura los detalles del proyecto.</p>
      </header>
      <NewProspectForm />
    </section>
  )
}
