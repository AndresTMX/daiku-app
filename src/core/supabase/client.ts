import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const url = import.meta.env.VITE_SUPABASE_URL
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

if (!url || !publishableKey) {
  throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. Copia .env.example a .env.local.')
}

/**
 * Único cliente de Supabase de la app. PKCE para los flujos que inicia el propio usuario (recuperación);
 * la invitación entra por `verifyOtp` con `token_hash`, no por la URL con tokens (ver CLAUDE.md).
 */
export const supabase = createClient<Database>(url, publishableKey, {
  auth: {
    flowType: 'pkce',
    detectSessionInUrl: true,
    autoRefreshToken: true,
    persistSession: true,
  },
})
