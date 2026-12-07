import { Button, FieldError, Form, Label, ListBox, Select, Spinner, TextArea, TextField, type Key } from '@heroui/react'
import { useState, type SyntheticEvent } from 'react'
import { FormMessage } from '../../../../shared/components/FormMessage'
import { useAddCommentMutation } from '../../application/clientsAPI'
import { parseCommentForm, type CommentCategory } from '../../domain/client'

interface CommentFormProps {
  clientId: string
  categories: CommentCategory[]
}

/** Formulario en línea (no es un diálogo): los comentarios se agregan y no se editan. */
export function CommentForm({ clientId, categories }: CommentFormProps) {
  const [addComment, { isLoading }] = useAddCommentMutation()
  const [category, setCategory] = useState<Key | null>(categories[0]?.code ?? null)
  const [body, setBody] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ category?: string; body?: string }>({})
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = parseCommentForm({ category: String(category ?? ''), body })
    if (!parsed.ok) {
      setFieldErrors(parsed.errors)
      return
    }
    setFieldErrors({})
    setError(null)
    const result = await addComment({ clientId, input: parsed.value })
    if (result.error) setError(result.error.message ?? 'No se pudo guardar el comentario.')
    else setBody('')
  }

  return (
    <Form className="flex flex-col gap-3" validationErrors={fieldErrors} onSubmit={onSubmit}>
      <Select isRequired name="category" value={category} onChange={setCategory}>
        <Label>Categoría</Label>
        <Select.Trigger>
          <Select.Value />
          <Select.Indicator />
        </Select.Trigger>
        <Select.Popover>
          <ListBox>
            {categories.map((item) => (
              <ListBox.Item key={item.code} id={item.code} textValue={item.name}>
                {item.name}
                <ListBox.ItemIndicator />
              </ListBox.Item>
            ))}
          </ListBox>
        </Select.Popover>
      </Select>
      <TextField isRequired name="body" value={body} onChange={setBody}>
        <Label>Comentario</Label>
        <TextArea className="min-h-24" />
        <FieldError />
      </TextField>
      {error && <FormMessage message={error} status="danger" />}
      <div className="flex justify-end">
        <Button isPending={isLoading} type="submit">
          {({ isPending }) => (
            <>
              {isPending ? <Spinner color="current" size="sm" /> : null}
              Agregar comentario
            </>
          )}
        </Button>
      </div>
    </Form>
  )
}
