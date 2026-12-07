import { Button, FieldError, Form, Input, Label, Spinner, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { safeNextPath } from '../../../../core/auth/safeNextPath'
import { signIn } from '../../infrastructure/authService'
import { FormMessage } from '../../../../shared/components/FormMessage'

export function LoginForm() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const result = await signIn(String(form.get('email')).trim(), String(form.get('password')))
    setPending(false)
    if (result.ok) void navigate(safeNextPath(params.get('next')), { replace: true })
    else setError(result.message)
  }

  return (
    <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
      <TextField isRequired autoComplete="email" name="email" type="email">
        <Label>Correo</Label>
        <Input placeholder="tu@correo.com" />
        <FieldError />
      </TextField>
      <TextField isRequired autoComplete="current-password" name="password" type="password">
        <Label>Contraseña</Label>
        <Input />
        <FieldError />
      </TextField>
      {error && <FormMessage message={error} status="danger" />}
      <Button fullWidth isPending={pending} type="submit">
        {({ isPending }) => (
          <>
            {isPending ? <Spinner color="current" size="sm" /> : null}
            Iniciar sesión
          </>
        )}
      </Button>
    </Form>
  )
}
