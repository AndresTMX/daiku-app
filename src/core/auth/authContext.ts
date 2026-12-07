import type { User } from '@supabase/supabase-js'
import { createContext } from 'react'

export interface AuthContextValue {
  /** `loading` solo dura hasta que Supabase entrega `INITIAL_SESSION`. */
  status: 'loading' | 'authenticated' | 'unauthenticated'
  user: User | null
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
