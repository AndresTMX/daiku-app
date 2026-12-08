import { parseAddressForm, parseClientForm, parseContactForm } from '../../clients/domain/client'
import { checkName } from '../../../shared/utils/sanitize'

/** Valores que el selector de opciones usa para «ninguno», «el contacto principal» y «otro». */
export const NONE = '__none__'
export const MAIN = '__main__'
export const OTHER = '__other__'

/** Forma que espera la RPC `create_prospect` (ver el encabezado de la migración `projects`). */
export interface ProspectPayload {
  branch_id: string
  name: string
  description: string | null
  client: { id: string } | { name: string; kind: string }
  main_contact?: ContactPayload
  address?: { id: string } | AddressPayload
  survey?: {
    local_starts_at: string
    minutes: number
    responsible_id: string
    contact?: { id: string } | { main: true } | ContactPayload
  }
}

interface ContactPayload {
  name: string
  phone: string | null
  email: string | null
  relationship: string | null
}

interface AddressPayload {
  label: string
  street: string
  exterior_number: string | null
  interior_number: string | null
  neighborhood: string | null
  city: string | null
  state: string | null
  postal_code: string | null
  reference: string | null
  maps_url: string | null
}

export type ProspectErrors = Record<string, string>
export type ProspectResult = { ok: true; payload: ProspectPayload } | { ok: false; errors: ProspectErrors }

interface Context {
  mode: 'existing' | 'new'
  /** Cliente elegido en el selector; solo cuenta con `mode: 'existing'`. */
  clientId: string | null
}

const SURVEY_MINUTES = 60

/**
 * Convierte los campos del formulario de alta en el payload de la RPC, o en errores por campo (las claves son los
 * `name` de los inputs, para `Form.validationErrors`). Reutiliza los parsers de clientes: una sola regla de saneamiento.
 */
export function parseProspectForm(values: Record<string, string>, context: Context): ProspectResult {
  const errors: ProspectErrors = {}
  const get = (name: string) => values[name] ?? ''

  // Proyecto ---------------------------------------------------------------------------------------------------------
  const projectName = checkName(get('projectName'), { what: 'el nombre', max: 120 })
  if (!projectName.ok) errors.projectName = projectName.error
  else if (!projectName.value) errors.projectName = 'Escribe el nombre del proyecto.'
  if (!get('branch')) errors.branch = 'Elige la sucursal.'
  const description = get('projectDetails').trim()
  if (description.length > 2000) errors.projectDetails = 'Los detalles admiten hasta 2000 caracteres.'

  // Cliente ----------------------------------------------------------------------------------------------------------
  let client: ProspectPayload['client'] | null = null
  let mainContact: ContactPayload | undefined
  if (context.mode === 'existing') {
    if (context.clientId) client = { id: context.clientId }
    else errors.client = 'Elige un cliente o captura uno nuevo.'
  } else {
    const parsed = parseClientForm({ kind: get('newClientKind'), name: get('newClientName') })
    if (!parsed.ok) {
      if (parsed.errors.name) errors.newClientName = parsed.errors.name
      if (parsed.errors.kind) errors.newClientKind = parsed.errors.kind
    } else client = { name: parsed.value.name, kind: parsed.value.kind }
    const contact = parseContact('newClient', values, errors)
    if (contact) mainContact = contact
  }

  // Levantamiento: la fecha y la hora van juntas; sin ellas no se agenda visita -----------------------------------------
  const date = get('surveyDate')
  const time = get('surveyTime')
  const wantsSurvey = Boolean(date || time)
  if (wantsSurvey && !date) errors.surveyDate = 'Falta la fecha.'
  if (wantsSurvey && !time) errors.surveyTime = 'Falta la hora.'
  if (wantsSurvey && !get('surveyOwner')) errors.surveyOwner = 'Elige quién irá al levantamiento.'

  // Domicilio: de un cliente existente se elige; si no, se captura. Es obligatorio solo si hay visita ------------------------
  let address: ProspectPayload['address']
  const existingAddress = context.mode === 'existing' && get('surveyAddress') && get('surveyAddress') !== OTHER ? get('surveyAddress') : null
  if (existingAddress) address = { id: existingAddress }
  else if (get('surveyStreet').trim() || wantsSurvey) {
    const parsed = parseAddressForm({
      label: 'Obra',
      street: get('surveyStreet'),
      exteriorNumber: get('surveyExteriorNumber'),
      interiorNumber: get('surveyInteriorNumber'),
      neighborhood: get('surveyNeighborhood'),
      city: get('surveyCity'),
      state: get('surveyState'),
      postalCode: get('surveyPostalCode'),
      reference: get('surveyReference'),
      mapsUrl: get('surveyMapsUrl'),
    })
    if (!parsed.ok) {
      const fields = { street: 'surveyStreet', exteriorNumber: 'surveyExteriorNumber', interiorNumber: 'surveyInteriorNumber', neighborhood: 'surveyNeighborhood', city: 'surveyCity', state: 'surveyState', postalCode: 'surveyPostalCode', reference: 'surveyReference', mapsUrl: 'surveyMapsUrl', label: 'surveyStreet' } as const
      for (const [key, message] of Object.entries(parsed.errors)) errors[fields[key as keyof typeof fields]] = message
    } else {
      const v = parsed.value
      address = {
        label: v.label,
        street: v.street,
        exterior_number: v.exteriorNumber,
        interior_number: v.interiorNumber,
        neighborhood: v.neighborhood,
        city: v.city,
        state: v.state,
        postal_code: v.postalCode,
        reference: v.reference,
        maps_url: v.mapsUrl,
      }
    }
  }

  // Contacto que atiende ----------------------------------------------------------------------------------------------------
  let surveyContact: NonNullable<ProspectPayload['survey']>['contact']
  if (wantsSurvey) {
    const choice = get('surveyContact')
    if (choice === MAIN) surveyContact = mainContact ? { main: true } : undefined
    else if (choice === OTHER) {
      const contact = parseContact('survey', values, errors)
      if (contact) surveyContact = contact
    } else if (choice) surveyContact = { id: choice }
  }

  if (Object.keys(errors).length > 0 || !client) return { ok: false, errors }

  return {
    ok: true,
    payload: {
      branch_id: get('branch'),
      name: projectName.ok ? projectName.value : '',
      description: description || null,
      client,
      ...(mainContact ? { main_contact: mainContact } : {}),
      ...(address ? { address } : {}),
      ...(wantsSurvey
        ? {
            survey: {
              local_starts_at: `${date}T${time}`,
              minutes: SURVEY_MINUTES,
              responsible_id: get('surveyOwner'),
              ...(surveyContact ? { contact: surveyContact } : {}),
            },
          }
        : {}),
    },
  }
}

/** Un contacto capturado: sin nombre se considera «no capturado» (null); con nombre se valida completo. */
function parseContact(prefix: string, values: Record<string, string>, errors: ProspectErrors): ContactPayload | null {
  const get = (suffix: string) => values[`${prefix}Contact${suffix}`] ?? ''
  const relationship = get('Relationship') === NONE ? '' : get('Relationship')
  if (!get('Name').trim() && !get('Phone').trim() && !get('Email').trim()) return null
  const parsed = parseContactForm({ name: get('Name'), phone: get('Phone'), email: get('Email'), roles: [], relationship, isPrimary: false })
  if (!parsed.ok) {
    if (parsed.errors.name) errors[`${prefix}ContactName`] = parsed.errors.name
    if (parsed.errors.phone) errors[`${prefix}ContactPhone`] = parsed.errors.phone
    if (parsed.errors.email) errors[`${prefix}ContactEmail`] = parsed.errors.email
    return null
  }
  return { name: parsed.value.name, phone: parsed.value.phone, email: parsed.value.email, relationship: parsed.value.relationship }
}
