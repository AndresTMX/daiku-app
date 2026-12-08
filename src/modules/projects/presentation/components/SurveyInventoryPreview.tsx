import { Accordion, Button, Chip } from '@heroui/react'
import { IconChevronDown, IconPlus } from '../../../../shared/icons'
import {
  FINISH_LABELS,
  formatDimensions,
  HARDWARE_LABELS,
  listFields,
  summarizeSpace,
  type SurveyFurniture,
  type SurveySpace,
} from '../../domain/projectSurveyPreview'
import { FurnitureActionsMenu } from './FurnitureActionsMenu'

function FieldList({ title, fields }: { title: string; fields: { label: string; value: string }[] }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{title}</dt>
      {fields.length === 0 ? (
        <dd className="text-sm text-muted">—</dd>
      ) : (
        <dd className="mt-1 flex flex-col gap-0.5 text-sm">
          {fields.map((field) => (
            <span key={field.label}>
              <span className="text-muted">{field.label}: </span>
              {field.value}
            </span>
          ))}
        </dd>
      )}
    </div>
  )
}

function FurnitureItem({ item }: { item: SurveyFurniture }) {
  return (
    <li className="flex flex-col gap-3 rounded-lg border border-separator p-3" data-testid="survey-furniture">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <code className="break-all text-xs font-medium">{item.code}</code>
            <Chip color={item.line === 'PREMIUM' ? 'accent' : 'default'} size="sm" variant="soft">{item.line}</Chip>
          </div>
          <p className="font-medium">{item.label}</p>
        </div>
        <FurnitureActionsMenu furnitureLabel={item.label} />
      </div>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <FieldList title="Medidas" fields={[{ label: 'Alto × ancho × fondo', value: formatDimensions(item.dimensions) }]} />
        <FieldList title="Cantidad" fields={[{ label: 'Piezas', value: String(item.quantity) }]} />
        <FieldList title="Acabados" fields={listFields(item.finish, FINISH_LABELS)} />
        <FieldList title="Herrajes" fields={listFields(item.hardware, HARDWARE_LABELS)} />
      </dl>
      {item.note && <p className="text-sm text-muted">Nota: {item.note}</p>}
    </li>
  )
}

/** Inventario del levantamiento: un acordeón por espacio con sus muebles. Maqueta: nada se guarda. */
export function SurveyInventoryPreview({ spaces }: { spaces: SurveySpace[] }) {
  return (
    <Accordion allowsMultipleExpanded className="w-full" defaultExpandedKeys={spaces.length > 0 ? [spaces[0].id] : []} variant="surface">
      {spaces.map((space) => (
        <Accordion.Item key={space.id} id={space.id}>
          <Accordion.Heading>
            <Accordion.Trigger>
              <span className="flex min-w-0 flex-1 flex-col items-start gap-0.5 text-start sm:flex-row sm:items-center sm:gap-3">
                <span className="font-medium">{space.name}</span>
                <span className="text-sm text-muted">{summarizeSpace(space)}</span>
              </span>
              <Accordion.Indicator>
                <IconChevronDown />
              </Accordion.Indicator>
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body>
              <div className="flex flex-col gap-3">
                {space.furniture.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted">Este espacio aún no tiene muebles.</p>
                ) : (
                  <ul aria-label={`Muebles de ${space.name}`} className="flex flex-col gap-3">
                    {space.furniture.map((item) => (
                      <FurnitureItem key={item.code} item={item} />
                    ))}
                  </ul>
                )}
                <div>
                  <Button isDisabled size="sm" variant="outline">
                    <IconPlus className="size-4" />
                    Agregar mueble
                    <span className="text-xs text-muted">(Próximamente)</span>
                  </Button>
                </div>
              </div>
            </Accordion.Body>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion>
  )
}
