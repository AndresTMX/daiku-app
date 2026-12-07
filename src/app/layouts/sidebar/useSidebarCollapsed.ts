import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'sidebar:collapsed'

function readStored(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

/** Modo del menú lateral. Es una preferencia por dispositivo: vive en localStorage, no en Redux. */
export function useSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(readStored)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0')
    } catch {
      // Sin almacenamiento (modo privado): la preferencia dura solo la sesión.
    }
  }, [collapsed])

  const toggle = useCallback(() => setCollapsed((value) => !value), [])
  return { collapsed, toggle }
}
