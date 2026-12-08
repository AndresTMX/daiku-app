import { Button, FieldError, Form, Input, Label, Spinner, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { safeNextPath } from '../../../../core/auth/safeNextPath'
import { useAuth } from '../../../../core/auth/useAuth'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { passwordRequirements, validateNewPassword } from '../../domain/password'
import { changePassword, finishPasswordChange } from '../../infrastructure/authService'
import { PasswordRequirements } from '../components/PasswordRequirements'

type Errors = { password?: string; confirm?: string }

export function ChangePasswordForm() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { signOut } = useAuth()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  // La contraseña ya cambió pero el servidor aún no bajó la bandera: reintentar solo repite el paso 2
  // (volver a llamar a updateUser fallaría con `same_password`).
  const [passwordSaved, setPasswordSaved] = useState(false)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    if (!passwordSaved) {
      const check = validateNewPassword(password, confirm)
      if (!check.ok) {
        setErrors(check.errors)
        return
      }
    }
    setErrors({})
    setPending(true)
    if (!passwordSaved) {
      const changed = await changePassword(password)
      if (!changed.ok) {
        setPending(false)
        setError(changed.message)
        return
      }
      setPasswordSaved(true)
    }
    const done = await finishPasswordChange()
    setPending(false)
    if (!done.ok) {
      setError(done.message)
      return
    }
    setPassword('')
    setConfirm('')
    void navigate(safeNextPath(params.get('next')), { replace: true })
  }

  return (
    <Form className="flex flex-col gap-4" validationErrors={errors} onSubmit={onSubmit}>
      <TextField isRequired autoComplete="new-password" isDisabled={passwordSaved} name="password" type="password" value={password} onChange={setPassword}>
        <Label>Contraseña nueva</Label>
        <Input autoFocus />
        <FieldError />
      </TextField>
      <PasswordRequirements requirements={passwordRequirements(password)} />
      <TextField isRequired autoComplete="new-password" isDisabled={passwordSaved} name="confirm" type="password" value={confirm} onChange={setConfirm}>
        <Label>Confirma la contraseña</Label>
        <Input />
        <FieldError />
      </TextField>
      {error && <FormMessage message={error} status="danger" />}
      {passwordSaved && !error && <FormMessage message="Contraseña actualizada. Terminando el cambio…" status="success" />}
      <Button fullWidth isPending={pending} type="submit">
        {({ isPending }) => (
          <>
            {isPending ? <Spinner color="current" size="sm" /> : null}
            {passwordSaved ? 'Reintentar' : 'Cambiar contraseña'}
          </>
        )}
      </Button>
      <Button fullWidth isDisabled={pending} variant="ghost" onPress={() => void signOut()}>
        Cerrar sesión
      </Button>
    </Form>
  )
}
