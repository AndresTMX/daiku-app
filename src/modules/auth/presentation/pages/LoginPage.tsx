import { AuthCard } from '../components/AuthCard'
import { LoginForm } from '../containers/LoginForm'

export function LoginPage() {
  return (
    <AuthCard description="Ingresa con tu correo y contraseña." title="Iniciar sesión">
      <LoginForm />
    </AuthCard>
  )
}
