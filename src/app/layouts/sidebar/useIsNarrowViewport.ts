import { useSyncExternalStore } from 'react'

// Por debajo de `md` (768 px) el menú se fuerza al modo contraído: desplegado dejaría el contenido sin espacio.
const QUERY = '(max-width: 767px)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useIsNarrowViewport(): boolean {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
}
