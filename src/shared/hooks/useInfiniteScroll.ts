import { useCallback, useEffect, useRef } from 'react'

/**
 * Llama a `onReachEnd` cuando el centinela (el elemento al que se asigna el ref devuelto) entra en pantalla,
 * con 200 px de margen para cargar antes de llegar al final. Con `enabled = false` no observa nada.
 * `root` es el contenedor con scroll propio (p. ej. una tarjeta de alto fijo); sin él se observa el viewport.
 * Sin IntersectionObserver (navegadores muy viejos) no hace nada: la UI debe ofrecer también un botón.
 */
export function useInfiniteScroll(onReachEnd: () => void, enabled: boolean, root: Element | null = null) {
  const callback = useRef(onReachEnd)
  useEffect(() => {
    callback.current = onReachEnd
  })

  const observer = useRef<IntersectionObserver | null>(null)
  return useCallback(
    (node: HTMLElement | null) => {
      observer.current?.disconnect()
      observer.current = null
      if (!node || !enabled || typeof IntersectionObserver === 'undefined') return
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) callback.current()
        },
        { root, rootMargin: '200px' },
      )
      observer.current.observe(node)
    },
    [enabled, root],
  )
}
