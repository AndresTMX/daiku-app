import { BranchesList } from '../containers/BranchesList'

export function BranchesPage() {
  return (
    <section className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">Sucursales</h1>
        <p className="mt-1 text-muted">
          Ubicaciones del negocio. Cada usuario trabaja en las sucursales que tiene asignadas.
        </p>
      </header>
      <BranchesList />
    </section>
  )
}
