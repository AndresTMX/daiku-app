import { NewUserButton } from '../containers/NewUserButton'
import { UsersList } from '../containers/UsersList'

export function UsersPage() {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Usuarios</h1>
          <p className="mt-1 text-muted">Personas con acceso al sistema, sus roles y su estado.</p>
        </div>
        <NewUserButton />
      </header>
      <UsersList />
    </section>
  )
}
