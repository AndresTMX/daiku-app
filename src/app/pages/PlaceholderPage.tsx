interface PlaceholderPageProps {
  title: string
}

/** Pantalla provisional de las rutas que aún no tienen módulo. Se reemplaza al crear cada módulo. */
export function PlaceholderPage({ title }: PlaceholderPageProps) {
  return (
    <section>
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted">Esta sección aún no tiene contenido.</p>
    </section>
  )
}
