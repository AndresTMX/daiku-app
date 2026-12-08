import { AuthCard } from '../components/AuthCard'
import { ChangePasswordForm } from '../containers/ChangePasswordForm'

export function ChangePasswordPage() {
  return (
    <AuthCard description="Tu contraseña es temporal. Elige una nueva para continuar." title="Cambia tu contraseña">
      <ChangePasswordForm />
    </AuthCard>
  )
}
