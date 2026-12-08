import { RolesList } from '../containers/RolesList'

export function RolesPage() {
  return (
    <section className="flex flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">Roles</h1>
        <p className="mt-1 text-muted">Qué puede hacer cada rol. Por ahora solo existe el rol admin; crear y editar roles llegará después.</p>
      </header>
      <RolesList />
    </section>
  )
}
