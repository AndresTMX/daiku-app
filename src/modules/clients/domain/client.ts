import { checkEmail, checkMultiline, checkName, checkPhone, checkPostalCode, checkStreetNumber, normalizeText } from '../../../shared/utils/sanitize'

export const CLIENT_KINDS = ['individual', 'company', 'developer'] as const
export type ClientKind = (typeof CLIENT_KINDS)[number]

export const CLIENT_KIND_LABELS: Record<ClientKind, string> = {
  individual: 'Particular',
  company: 'Empresa',
  developer: 'Desarrollador',
}

export const CONTACT_ROLES = ['decides', 'pays', 'receives'] as const
export type ContactRole = (typeof CONTACT_ROLES)[number]

export const CONTACT_ROLE_LABELS: Record<ContactRole, string> = {
  decides: 'Decide',
  pays: 'Paga',
  receives: 'Recibe en obra',
}

/** La etapa (prospecto / cliente) no se guarda: se deriva de los proyectos cuando exista ese módulo. */
export interface Client {
  id: string
  kind: ClientKind
  name: string
  active: boolean
  createdAt: string
}

export interface ClientContact {
  id: string
  clientId: string
  name: string
  phone: string | null
  email: string | null
  roles: ContactRole[]
  /** Código del catálogo `client_contact_relationships` (quién es para el cliente); distinto de `roles`. */
  relationship: string | null
  isPrimary: boolean
  active: boolean
}

export interface ContactRelationship {
  code: string
  name: string
}

export interface ClientAddress {
  id: string
  clientId: string
  label: string
  street: string
  /** Opcionales: los domicilios anteriores a la separación traen el número dentro de `street`. */
  exteriorNumber: string | null
  interiorNumber: string | null
  neighborhood: string | null
  city: string | null
  state: string | null
  postalCode: string | null
  reference: string | null
  /** Enlace de Google Maps; la BD solo acepta https de dominios de Maps. */
  mapsUrl: string | null
  active: boolean
}

export interface CommentCategory {
  code: string
  name: string
}

export interface ClientComment {
  id: string
  clientId: string
  category: string
  body: string
  /** Quién lo escribió; `null` si esa cuenta ya no existe. El nombre sale del directorio de usuarios. */
  createdBy: string | null
  createdAt: string
}

export const isClientKind = (value: string): value is ClientKind => (CLIENT_KINDS as readonly string[]).includes(value)
export const isContactRole = (value: string): value is ContactRole => (CONTACT_ROLES as readonly string[]).includes(value)

/** Tamaño de página del listado. La BD limita a 100; el scroll infinito pide la siguiente con el cursor. */
export const CLIENTS_PAGE_SIZE = 50

/** Máximo de coincidencias en un selector con búsqueda (`ClientPicker`). */
export const CLIENT_OPTIONS_LIMIT = 8

/** Posición del último cliente cargado: `(name, id)` es el orden estable del listado. */
export interface ClientsCursor {
  name: string
  id: string
}

export interface ClientsPage {
  items: Client[]
  /** `null` cuando no hay más páginas. */
  nextCursor: ClientsCursor | null
  /** Coincidencias totales; solo viene en la primera página (`null` en las siguientes). */
  total: number | null
}

/**
 * La BD devuelve `limit + 1` filas: la extra solo avisa que hay más. Se muestran `limit` y el cursor apunta
 * al último mostrado (no a la fila extra), así la siguiente página la incluye.
 */
export function toClientsPage(rows: Client[], limit: number, total: number | null = null): ClientsPage {
  const items = rows.slice(0, limit)
  const last = items[items.length - 1]
  return { items, nextCursor: rows.length > limit && last ? { name: last.name, id: last.id } : null, total }
}

export const CLIENTS_PATH = '/ventas/clientes'

/**
 * Ruta de vuelta al listado conservando búsqueda y filtros. El `state` del router lo puede haber puesto cualquiera,
 * así que solo se acepta una query string; lo demás cae en el listado sin filtros.
 */
export function clientsListPath(state: unknown): string {
  const list = typeof state === 'object' && state !== null && 'list' in state ? state.list : null
  return typeof list === 'string' && list.startsWith('?') ? `${CLIENTS_PATH}${list}` : CLIENTS_PATH
}

export const CLIENT_TABS = ['contacts', 'addresses', 'comments'] as const
export type ClientTab = (typeof CLIENT_TABS)[number]

/** El valor llega de la URL: nunca se confía en él; lo desconocido cae en la primera pestaña. */
export function parseClientTab(value: string | null): ClientTab {
  return (CLIENT_TABS as readonly string[]).includes(value ?? '') ? (value as ClientTab) : 'contacts'
}

const orNull = (value: string) => value || null

export type FormResult<TValue, TField extends string> =
  | { ok: true; value: TValue }
  | { ok: false; errors: Partial<Record<TField, string>> }

/** Longitudes máximas; la BD las repite con CHECK. */
export const LIMITS = { name: 120, label: 40, street: 120, area: 80, reference: 500, comment: 2000 } as const

export function parseClientForm(input: { kind: string; name: string }): FormResult<{ kind: ClientKind; name: string }, 'kind' | 'name'> {
  const errors: Partial<Record<'kind' | 'name', string>> = {}
  const name = checkName(input.name, { what: 'el nombre', max: LIMITS.name })
  if (!name.ok) errors.name = name.error
  else if (!name.value) errors.name = 'Escribe el nombre del cliente.'
  if (!isClientKind(input.kind)) errors.kind = 'Elige el tipo de cliente.'
  if (Object.keys(errors).length > 0 || !name.ok || !isClientKind(input.kind)) return { ok: false, errors }
  return { ok: true, value: { kind: input.kind, name: name.value } }
}

export interface ContactInput {
  name: string
  phone: string | null
  email: string | null
  roles: ContactRole[]
  relationship: string | null
  isPrimary: boolean
}

/**
 * Misma regla que el CHECK de `client_addresses.maps_url`: solo https a Google Maps, sin espacios. Se valida aquí para
 * avisar en el formulario; la barrera real es la BD (el enlace se pinta como `<a>`, así que no puede ser otro esquema).
 */
const MAPS_URL =
  /^https:\/\/((www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?\/maps|maps\.google\.[a-z]{2,3}(\.[a-z]{2})?|maps\.app\.goo\.gl|goo\.gl\/maps)([/?#].*)?$/i
export const isMapsUrl = (value: string): boolean => value.length <= 2048 && !/\s/.test(value) && MAPS_URL.test(value)

export function parseContactForm(input: {
  name: string
  phone: string
  email: string
  roles: string[]
  relationship: string
  isPrimary: boolean
}): FormResult<ContactInput, 'name' | 'phone' | 'email'> {
  const errors: Partial<Record<'name' | 'phone' | 'email', string>> = {}
  const name = checkName(input.name, { what: 'el nombre', max: LIMITS.name })
  const phone = checkPhone(input.phone)
  const email = checkEmail(input.email)
  if (!name.ok) errors.name = name.error
  else if (!name.value) errors.name = 'Escribe el nombre del contacto.'
  if (!phone.ok) errors.phone = phone.error
  if (!email.ok) errors.email = email.error
  if (Object.keys(errors).length > 0 || !name.ok || !phone.ok || !email.ok) return { ok: false, errors }
  return {
    ok: true,
    value: {
      name: name.value,
      phone: orNull(phone.value),
      email: orNull(email.value),
      roles: input.roles.filter(isContactRole),
      relationship: orNull(normalizeText(input.relationship)),
      isPrimary: input.isPrimary,
    },
  }
}

export interface AddressInput {
  label: string
  street: string
  exteriorNumber: string | null
  interiorNumber: string | null
  neighborhood: string | null
  city: string | null
  state: string | null
  postalCode: string | null
  reference: string | null
  mapsUrl: string | null
}

export type AddressField = 'label' | 'street' | 'exteriorNumber' | 'interiorNumber' | 'neighborhood' | 'city' | 'state' | 'postalCode' | 'reference' | 'mapsUrl'

export function parseAddressForm(input: Record<AddressField, string>): FormResult<AddressInput, AddressField> {
  const errors: Partial<Record<AddressField, string>> = {}
  const text = (field: AddressField, what: string, max: number) => {
    const result = checkName(input[field], { what, max })
    if (!result.ok) errors[field] = result.error
    return result.ok ? result.value : ''
  }
  const label = text('label', 'la etiqueta', LIMITS.label)
  const street = text('street', 'la calle', LIMITS.street)
  const neighborhood = text('neighborhood', 'la colonia', LIMITS.area)
  const city = text('city', 'la ciudad', LIMITS.area)
  const state = text('state', 'el estado', LIMITS.area)
  if (!street && !errors.street) errors.street = 'Escribe la calle.'

  const exterior = checkStreetNumber(input.exteriorNumber)
  const interior = checkStreetNumber(input.interiorNumber)
  const postal = checkPostalCode(input.postalCode)
  const reference = checkMultiline(input.reference, { what: 'la referencia', max: LIMITS.reference })
  if (!exterior.ok) errors.exteriorNumber = exterior.error
  if (!interior.ok) errors.interiorNumber = interior.error
  if (!postal.ok) errors.postalCode = postal.error
  if (!reference.ok) errors.reference = reference.error

  const mapsUrl = input.mapsUrl.trim()
  if (mapsUrl && !isMapsUrl(mapsUrl)) errors.mapsUrl = 'Pega un enlace de Google Maps (https://maps.app.goo.gl/… o https://www.google.com/maps/…).'
  if (Object.keys(errors).length > 0 || !exterior.ok || !interior.ok || !postal.ok || !reference.ok) return { ok: false, errors }
  return {
    ok: true,
    value: {
      label: label || 'Principal',
      street,
      exteriorNumber: orNull(exterior.value),
      interiorNumber: orNull(interior.value),
      neighborhood: orNull(neighborhood),
      city: orNull(city),
      state: orNull(state),
      postalCode: orNull(postal.value),
      reference: orNull(reference.value),
      mapsUrl: orNull(mapsUrl),
    },
  }
}

export function parseCommentForm(input: { category: string; body: string }): FormResult<{ category: string; body: string }, 'category' | 'body'> {
  const errors: Partial<Record<'category' | 'body', string>> = {}
  const body = checkMultiline(input.body, { what: 'el comentario', max: LIMITS.comment })
  if (!input.category) errors.category = 'Elige una categoría.'
  if (!body.ok) errors.body = body.error
  else if (!body.value) errors.body = 'Escribe el comentario.'
  if (Object.keys(errors).length > 0 || !body.ok) return { ok: false, errors }
  return { ok: true, value: { category: input.category, body: body.value } }
}

/** «Calle 123, Int. 4»; los domicilios anteriores a la separación ya traen el número dentro de `street`. */
export function formatStreet(address: Pick<ClientAddress, 'street' | 'exteriorNumber' | 'interiorNumber'>): string {
  const base = [address.street, address.exteriorNumber].filter(Boolean).join(' ')
  return address.interiorNumber ? `${base}, Int. ${address.interiorNumber}` : base
}
