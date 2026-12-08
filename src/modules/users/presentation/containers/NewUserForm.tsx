import { Checkbox, CheckboxGroup, Drawer, FieldError, Form, Input, Label, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { useAppDispatch } from '../../../../core/store/hooks'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useBranchesQuery } from '../../../branches'
import { createUserAction } from '../../application/userAdminActions'
import { useRolesQuery } from '../../application/usersAPI'
import { NAME_MAX, parseCreateUserForm, serverFieldErrors, type CreateUserFormErrors, type Credentials } from '../../domain/userAdmin'
import { DrawerFormActions } from '../components/DrawerFormActions'

interface NewUserFormProps {
  onCreated: (credentials: Credentials) => void
  onCancel: () => void
}

export function NewUserForm({ onCreated, onCancel }: NewUserFormProps) {
  const dispatch = useAppDispatch()
  const { data: roleOptions = [], isLoading: rolesLoading, error: rolesError } = useRolesQuery()
  const { data: branches = [] } = useBranchesQuery()
  const [roles, setRoles] = useState<string[]>([])
  const [branchIds, setBranchIds] = useState<string[]>([])
  const [fieldErrors, setFieldErrors] = useState<CreateUserFormErrors>({})
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = parseCreateUserForm({
      email: String(form.get('email') ?? ''),
      firstName: String(form.get('firstName') ?? ''),
      lastName: String(form.get('lastName') ?? ''),
      roles,
      branchIds,
    })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    setPending(true)
    // Aviso: el resultado trae la contraseña temporal; va directo al estado del padre, sin pasar por el store.
    const result = await dispatch(createUserAction(parsed.value))
    setPending(false)
    if (result.ok) {
      onCreated(result.credentials)
      return
    }
    setFieldErrors(serverFieldErrors(result.error.fields))
    setError(result.error.message)
  }

  return (
    <Form className="mt-4 flex min-h-0 flex-1 flex-col" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <Drawer.Body className="flex flex-col gap-4">
        <TextField isRequired autoFocus maxLength={254} name="email">
          <Label>Correo</Label>
          <Input autoCapitalize="none" autoComplete="off" inputMode="email" placeholder="nombre@dominio.com" spellCheck={false} />
          <FieldError />
        </TextField>
        <TextField isRequired autoComplete="off" maxLength={NAME_MAX} name="firstName">
          <Label>Nombre</Label>
          <Input />
          <FieldError />
        </TextField>
        <TextField isRequired autoComplete="off" maxLength={NAME_MAX} name="lastName">
          <Label>Apellido</Label>
          <Input />
          <FieldError />
        </TextField>
        <CheckboxGroup isInvalid={Boolean(fieldErrors.roles)} name="roles" value={roles} onChange={setRoles}>
          <Label>Roles</Label>
          {rolesLoading && <p className="text-sm text-muted">Cargando roles…</p>}
          {rolesError && <FormMessage message="No se pudieron cargar los roles." status="danger" />}
          {roleOptions.map((role) => (
            <Checkbox key={role.name} value={role.name}>
              <Checkbox.Content>
                <Checkbox.Control>
                  <Checkbox.Indicator />
                </Checkbox.Control>
                <span className="flex flex-col">
                  <span>{role.name}</span>
                  {role.description && <span className="text-xs text-muted">{role.description}</span>}
                </span>
              </Checkbox.Content>
            </Checkbox>
          ))}
          {fieldErrors.roles && <FieldError>{fieldErrors.roles}</FieldError>}
        </CheckboxGroup>
        {branches.length > 0 && (
          <CheckboxGroup name="branches" value={branchIds} onChange={setBranchIds}>
            <Label>Sucursales (opcional)</Label>
            {branches
              .filter((branch) => branch.active)
              .map((branch) => (
                <Checkbox key={branch.id} value={branch.id}>
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    {branch.name}
                  </Checkbox.Content>
                </Checkbox>
              ))}
          </CheckboxGroup>
        )}
        {error && <FormMessage message={error} status="danger" />}
      </Drawer.Body>
      <DrawerFormActions isPending={pending} submitLabel="Crear usuario" onCancel={onCancel} />
    </Form>
  )
}
