import { ClientsList } from '../containers/ClientsList'

export function ClientsPage() {
  return (
    <section className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">Clientes</h1>
        <p className="mt-1 text-muted">Cuentas, contactos y domicilios. Todos los clientes son visibles en todas las sucursales.</p>
      </header>
      <ClientsList />
    </section>
  )
}
