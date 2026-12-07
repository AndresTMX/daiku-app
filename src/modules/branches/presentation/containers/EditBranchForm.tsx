import { Button, FieldError, Form, Input, Label, Spinner, Switch, TextField } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useUpdateBranchMutation } from '../../application/branchesAPI'
import { parseBranchForm, type Branch, type BranchFieldErrors } from '../../domain/branch'

interface EditBranchFormProps {
  branch: Branch
  onSaved: () => void
  onCancel: () => void
}

/** Formulario de edición: valida, guarda con la mutación y avisa. `code` se muestra pero no se puede cambiar. */
export function EditBranchForm({ branch, onSaved, onCancel }: EditBranchFormProps) {
  const [updateBranch, { isLoading }] = useUpdateBranchMutation()
  const [active, setActive] = useState(branch.active)
  const [fieldErrors, setFieldErrors] = useState<BranchFieldErrors>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const parsed = parseBranchForm({
      name: String(form.get('name') ?? ''),
      address: String(form.get('address') ?? ''),
      timezone: String(form.get('timezone') ?? ''),
      active,
    })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = await updateBranch({ id: branch.id, changes: parsed.value })
    if (result.error) setError(result.error.message ?? 'No se pudo guardar la sucursal.')
    else onSaved()
  }

  return (
    <Form className="flex flex-col gap-4" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <TextField isDisabled defaultValue={branch.code} name="code">
        <Label>Código</Label>
        <Input />
      </TextField>
      <TextField isRequired defaultValue={branch.name} name="name">
        <Label>Nombre</Label>
        <Input />
        <FieldError />
      </TextField>
      <TextField defaultValue={branch.address ?? ''} name="address">
        <Label>Dirección</Label>
        <Input />
      </TextField>
      <TextField isRequired defaultValue={branch.timezone} name="timezone">
        <Label>Zona horaria</Label>
        <Input placeholder="America/Mexico_City" />
        <FieldError />
      </TextField>
      <Switch isSelected={active} onChange={setActive}>
        <Switch.Content>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          Sucursal activa
        </Switch.Content>
      </Switch>
      {error && <FormMessage message={error} status="danger" />}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onPress={onCancel}>
          Cancelar
        </Button>
        <Button isPending={isLoading} type="submit">
          {({ isPending }) => (
            <>
              {isPending ? <Spinner color="current" size="sm" /> : null}
              Guardar
            </>
          )}
        </Button>
      </div>
    </Form>
  )
}
