import { supabase } from '../../../core/supabase/client'

/** Cambios agrupados: `ids` son los clientes tocados y `listChanged` avisa de altas y bajas. */
export interface ClientChanges {
  ids: string[]
  listChanged: boolean
}

type Listener = (changes: ClientChanges) => void

/** Los cambios llegan en ráfagas (un alta toca varias filas): se agrupan antes de avisar. */
const DEBOUNCE_MS = 400

const listeners = new Set<Listener>()
let channel: ReturnType<typeof supabase.channel> | null = null
let timer: ReturnType<typeof setTimeout> | null = null
let pending: ClientChanges = { ids: [], listChanged: false }

function flush() {
  timer = null
  const changes = pending
  pending = { ids: [], listChanged: false }
  listeners.forEach((listener) => listener(changes))
}

function onChange(payload: { eventType: string; new: Record<string, unknown>; old: Record<string, unknown> }) {
  const id = payload.new.id ?? payload.old.id
  if (typeof id === 'string') pending.ids.push(id)
  // Un alta o un cambio de nombre/estado mueve filas del listado; un baja (que no existe hoy) también.
  pending.listChanged = true
  if (timer === null) timer = setTimeout(flush, DEBOUNCE_MS)
}

/**
 * Un solo canal Realtime compartido por todos los suscriptores (se abre con el primero y se cierra con el último).
 * Supabase aplica RLS a los eventos, así que solo llegan los de clientes que el usuario puede ver. La app no usa el
 * contenido del evento: solo invalida cachés y vuelve a pedir los datos por la vía normal.
 */
export function subscribeToClientChanges(listener: Listener): () => void {
  listeners.add(listener)
  if (channel === null) {
    channel = supabase
      .channel('clients-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clients' }, onChange)
      .subscribe()
  }
  return () => {
    listeners.delete(listener)
    if (listeners.size > 0) return
    if (timer !== null) clearTimeout(timer)
    timer = null
    pending = { ids: [], listChanged: false }
    if (channel !== null) void supabase.removeChannel(channel)
    channel = null
  }
}
