import type { PasswordRequirement } from '../../domain/password'

interface PasswordRequirementsProps {
  requirements: PasswordRequirement[]
}

/** Lista de requisitos de la contraseña con su estado en vivo. Presentacional. */
export function PasswordRequirements({ requirements }: PasswordRequirementsProps) {
  return (
    <ul aria-label="Requisitos de la contraseña" className="flex flex-col gap-1 text-sm">
      {requirements.map((req) => (
        <li key={req.id} className={req.met ? 'text-success' : 'text-muted'}>
          <span aria-hidden="true">{req.met ? '✓' : '•'}</span> {req.label}
          <span className="sr-only">{req.met ? ' (cumplido)' : ' (pendiente)'}</span>
        </li>
      ))}
    </ul>
  )
}
