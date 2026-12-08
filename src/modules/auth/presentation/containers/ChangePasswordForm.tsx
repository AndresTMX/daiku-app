import { Button, FieldError, Form, Input, Label, Spinner, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { safeNextPath } from '../../../../core/auth/safeNextPath'
import { useAuth } from '../../../../core/auth/useAuth'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { passwordRequirements, validateNewPassword } from '../../domain/password'
import { changePassword } from '../../infrastructure/authService'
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
  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    const check = validateNewPassword(password, confirm)
    if (!check.ok) {
      setErrors(check.errors)
      return
    }
    setErrors({})
    setPending(true)
    const changed = await changePassword(password)
    setPending(false)
    if (!changed.ok) {
      if (changed.notRequired) {
        void navigate('/', { replace: true })
        return
      }
      if (changed.fields?.password) setErrors({ password: changed.fields.password })
      setError(changed.message)
      return
    }
    setPassword('')
    setConfirm('')
    void navigate(safeNextPath(params.get('next')), { replace: true })
  }

  return (
    <Form className="flex flex-col gap-4" validationErrors={errors} onSubmit={onSubmit}>
      <TextField isRequired autoComplete="new-password" name="password" type="password" value={password} onChange={setPassword}>
        <Label>Contraseña nueva</Label>
        <Input autoFocus />
        <FieldError />
      </TextField>
      <PasswordRequirements requirements={passwordRequirements(password)} />
      <TextField isRequired autoComplete="new-password" name="confirm" type="password" value={confirm} onChange={setConfirm}>
        <Label>Confirma la contraseña</Label>
        <Input />
        <FieldError />
      </TextField>
      {error && <FormMessage message={error} status="danger" />}
      <Button fullWidth isPending={pending} type="submit">
        {({ isPending }) => (
          <>
            {isPending ? <Spinner color="current" size="sm" /> : null}
            Cambiar contraseña
          </>
        )}
      </Button>
      <Button fullWidth isDisabled={pending} variant="ghost" onPress={() => void signOut()}>
        Cerrar sesión
      </Button>
    </Form>
  )
}
