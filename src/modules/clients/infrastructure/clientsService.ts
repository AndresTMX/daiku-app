import type { PostgrestError } from '@supabase/supabase-js'
import type { ApiError } from '../../../core/store/api'
import { supabase } from '../../../core/supabase/client'
import {
  CLIENT_OPTIONS_LIMIT,
  CLIENTS_PAGE_SIZE,
  isClientKind,
  toClientsPage,
  type ClientsCursor,
  type ClientsPage,
  isContactRole,
  type AddressInput,
  type Client,
  type ClientAddress,
  type ClientComment,
  type ClientContact,
  type CommentCategory,
  type ContactInput,
  type ContactRelationship,
} from '../domain/client'

type Result<T> = { data: T } | { error: ApiError }

const fail = (error: PostgrestError): { error: ApiError } => ({
  error: {
    message: error.code === '42501' ? 'No tienes permiso para esta acción.' : error.message,
    code: error.code,
  },
})

const CLIENT_COLUMNS = 'id, kind, name, active, created_at'
const CONTACT_COLUMNS = 'id, client_id, name, phone, email, roles, relationship, is_primary, active'
const ADDRESS_COLUMNS = 'id, client_id, label, street, exterior_number, interior_number, neighborhood, city, state, postal_code, reference, maps_url, active'

interface ClientRow {
  id: string
  kind: string
  name: string
  active: boolean
  created_at: string
}

const toClient = (row: ClientRow): Client => ({
  id: row.id,
  kind: isClientKind(row.kind) ? row.kind : 'individual',
  name: row.name,
  active: row.active,
  createdAt: row.created_at,
})

/**
 * Una página del listado, buscada en la BD (RPC `search_clients`: sin acentos ni mayúsculas, comodines literales,
 * índice trigram y cursor `(name, id)`). Los inactivos se ocultan salvo que se pidan.
 */
export async function searchClients(args: {
  search: string
  includeInactive: boolean
  cursor: ClientsCursor | null
}): Promise<Result<ClientsPage>> {
  const { data, error } = await supabase.rpc('search_clients', {
    p_search: args.search.trim() || undefined,
    p_include_inactive: args.includeInactive,
    p_after_name: args.cursor?.name,
    p_after_id: args.cursor?.id,
    p_limit: CLIENTS_PAGE_SIZE,
    p_with_total: args.cursor === null,
  })
  if (error) return fail(error)
  const total = args.cursor === null ? Number(data[0]?.total ?? 0) : null
  return { data: toClientsPage(data.map(toClient), CLIENTS_PAGE_SIZE, total) }
}

/** Pocas coincidencias para un selector con búsqueda: sin total ni cursor, solo activos. */
export async function searchClientOptions(search: string): Promise<Result<Client[]>> {
  const { data, error } = await supabase.rpc('search_clients', {
    p_search: search.trim() || undefined,
    p_include_inactive: false,
    p_limit: CLIENT_OPTIONS_LIMIT,
    p_with_total: false,
  })
  if (error) return fail(error)
  return { data: data.slice(0, CLIENT_OPTIONS_LIMIT).map(toClient) }
}

export async function getClient(id: string): Promise<Result<Client>> {
  const { data, error } = await supabase.from('clients').select(CLIENT_COLUMNS).eq('id', id).maybeSingle()
  if (error) return fail(error)
  if (!data) return { error: { message: 'El cliente no existe o no tienes acceso.', code: 'not_found' } }
  return { data: toClient(data) }
}

export async function createClient(input: { kind: string; name: string }): Promise<Result<string>> {
  const { data, error } = await supabase.rpc('create_client', { p_kind: input.kind, p_name: input.name })
  if (error) return fail(error)
  return { data }
}

/** Un UPDATE sin permiso no falla (RLS): afecta 0 filas, así que se pide la fila de vuelta. */
async function archive(table: 'clients' | 'client_contacts' | 'client_addresses', id: string, active: boolean): Promise<Result<null>> {
  const { data, error } = await supabase.from(table).update({ active }).eq('id', id).select('id')
  if (error) return fail(error)
  if (data.length === 0) return { error: { message: 'No tienes permiso para esta acción, o el registro ya no existe.', code: 'no_rows' } }
  return { data: null }
}

export const setClientActive = (id: string, active: boolean) => archive('clients', id, active)
export const setContactActive = (id: string, active: boolean) => archive('client_contacts', id, active)
export const setAddressActive = (id: string, active: boolean) => archive('client_addresses', id, active)

export async function listContacts(clientId: string): Promise<Result<ClientContact[]>> {
  const { data, error } = await supabase
    .from('client_contacts')
    .select(CONTACT_COLUMNS)
    .eq('client_id', clientId)
    .order('is_primary', { ascending: false })
    .order('name')
  if (error) return fail(error)
  return {
    data: data.map((row) => ({
      id: row.id,
      clientId: row.client_id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      roles: row.roles.filter(isContactRole),
      relationship: row.relationship,
      isPrimary: row.is_primary,
      active: row.active,
    })),
  }
}

export async function addContact(clientId: string, input: ContactInput): Promise<Result<string>> {
  const { data, error } = await supabase.rpc('add_client_contact', {
    p_client: clientId,
    p_name: input.name,
    p_phone: input.phone ?? undefined,
    p_email: input.email ?? undefined,
    p_roles: input.roles,
    p_primary: input.isPrimary,
    p_relationship: input.relationship ?? undefined,
  })
  if (error) return fail(error)
  return { data }
}

/**
 * Edita un contacto (columnas con GRANT). `is_primary` no se toca aquí: cambia solo con `set_primary_client_contact`,
 * que mantiene un único principal. Sin permiso el UPDATE afecta 0 filas, por eso se pide la fila de vuelta.
 */
export async function updateContact(contactId: string, input: ContactInput): Promise<Result<null>> {
  const { data, error } = await supabase
    .from('client_contacts')
    .update({ name: input.name, phone: input.phone, email: input.email, roles: input.roles, relationship: input.relationship })
    .eq('id', contactId)
    .select('id')
  if (error) return fail(error)
  if (data.length === 0) return { error: { message: 'No tienes permiso para editar este contacto, o ya no existe.', code: 'no_rows' } }
  return { data: null }
}

export async function listContactRelationships(): Promise<Result<ContactRelationship[]>> {
  const { data, error } = await supabase
    .from('client_contact_relationships')
    .select('code, name')
    .eq('active', true)
    .order('sort_order')
  if (error) return fail(error)
  return { data }
}

export async function setPrimaryContact(contactId: string): Promise<Result<null>> {
  const { error } = await supabase.rpc('set_primary_client_contact', { p_contact: contactId })
  if (error) return fail(error)
  return { data: null }
}

export async function listAddresses(clientId: string): Promise<Result<ClientAddress[]>> {
  const { data, error } = await supabase.from('client_addresses').select(ADDRESS_COLUMNS).eq('client_id', clientId).order('created_at')
  if (error) return fail(error)
  return {
    data: data.map((row) => ({
      id: row.id,
      clientId: row.client_id,
      label: row.label,
      street: row.street,
      exteriorNumber: row.exterior_number,
      interiorNumber: row.interior_number,
      neighborhood: row.neighborhood,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
      reference: row.reference,
      mapsUrl: row.maps_url,
      active: row.active,
    })),
  }
}

/** Edita un domicilio (columnas con GRANT; sin permiso el UPDATE afecta 0 filas, por eso se pide la fila de vuelta). */
export async function updateAddress(addressId: string, input: AddressInput): Promise<Result<null>> {
  const { data, error } = await supabase
    .from('client_addresses')
    .update({
      label: input.label,
      street: input.street,
      exterior_number: input.exteriorNumber,
      interior_number: input.interiorNumber,
      neighborhood: input.neighborhood,
      city: input.city,
      state: input.state,
      postal_code: input.postalCode,
      reference: input.reference,
      maps_url: input.mapsUrl,
    })
    .eq('id', addressId)
    .select('id')
  if (error) return fail(error)
  if (data.length === 0) return { error: { message: 'No tienes permiso para editar este domicilio, o ya no existe.', code: 'no_rows' } }
  return { data: null }
}

export async function addAddress(clientId: string, input: AddressInput): Promise<Result<string>> {
  const { data, error } = await supabase.rpc('add_client_address', {
    p_client: clientId,
    p_street: input.street,
    p_exterior_number: input.exteriorNumber ?? undefined,
    p_interior_number: input.interiorNumber ?? undefined,
    p_label: input.label,
    p_neighborhood: input.neighborhood ?? undefined,
    p_city: input.city ?? undefined,
    p_state: input.state ?? undefined,
    p_postal_code: input.postalCode ?? undefined,
    p_reference: input.reference ?? undefined,
    p_maps_url: input.mapsUrl ?? undefined,
  })
  if (error) return fail(error)
  return { data }
}

export async function listCommentCategories(): Promise<Result<CommentCategory[]>> {
  const { data, error } = await supabase
    .from('client_comment_categories')
    .select('code, name')
    .eq('active', true)
    .order('sort_order')
  if (error) return fail(error)
  return { data }
}

export async function listComments(clientId: string): Promise<Result<ClientComment[]>> {
  const { data, error } = await supabase
    .from('client_comments')
    .select('id, client_id, category, body, created_by, created_at')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })
  if (error) return fail(error)
  return {
    data: data.map((row) => ({
      id: row.id,
      clientId: row.client_id,
      category: row.category,
      body: row.body,
      createdBy: row.created_by,
      createdAt: row.created_at,
    })),
  }
}

export async function addComment(clientId: string, input: { category: string; body: string }): Promise<Result<string>> {
  const { data, error } = await supabase.rpc('add_client_comment', {
    p_client: clientId,
    p_category: input.category,
    p_body: input.body,
  })
  if (error) return fail(error)
  return { data }
}
