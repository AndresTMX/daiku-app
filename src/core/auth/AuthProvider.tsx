import type { User } from '@supabase/supabase-js'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { api } from '../store/api'
import { useAppDispatch } from '../store/hooks'
import { supabase } from '../supabase/client'
import { AuthContext, type AuthContextValue } from './authContext'

interface AuthState {
  status: AuthContextValue['status']
  user: User | null
}

/** Respuestas con las que el servidor dice que la cuenta ya no es válida (suspendida o eliminada). */
const ACCOUNT_GONE = new Set([401, 403, 404])

/**
 * Único proveedor de sesión. `onAuthStateChange` es la única fuente de eventos; su callback es síncrono y
 * no llama a Supabase (hacerlo dentro puede bloquear el cliente). Montado dentro del router para poder navegar.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const [state, setState] = useState<AuthState>({ status: 'loading', user: null })

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setState(
        session
          ? { status: 'authenticated', user: session.user }
          : { status: 'unauthenticated', user: null },
      )
      if (event === 'SIGNED_OUT') {
        // Único punto de limpieza: nada del usuario anterior queda en la caché.
        dispatch(api.util.resetApiState())
        void navigate('/auth/login', { replace: true })
      } else if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        dispatch(api.util.invalidateTags(['Permissions']))
      }
    })
    return () => data.subscription.unsubscribe()
  }, [dispatch, navigate])

  // `getUser()` consulta al servidor (a diferencia de `getSession()`, que lee el almacenamiento local y no
  // se entera de una suspensión). Se llama al arrancar y al volver a la pestaña.
  useEffect(() => {
    const verify = async () => {
      if (document.visibilityState !== 'visible') return
      const { error } = await supabase.auth.getUser()
      if (error?.status && ACCOUNT_GONE.has(error.status)) {
        await supabase.auth.signOut({ scope: 'local' })
      }
    }
    void verify()
    document.addEventListener('visibilitychange', verify)
    return () => document.removeEventListener('visibilitychange', verify)
  }, [])

  const signOut = useCallback(async () => {
    await supabase.auth.signOut()
  }, [])

  const value = useMemo<AuthContextValue>(() => ({ ...state, signOut }), [state, signOut])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
