import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { useDebouncedValue } from './useDebouncedValue'

/**
 * Texto de un buscador sincronizado con un search param de la URL, sin que la URL gobierne el input.
 *
 * Un input controlado directamente por la URL pierde teclas: cada tecla navega y el texto vuelve al valor viejo
 * cuando termina la navegación. Aquí el input usa `text` (estado local, inmediato); pasado `delayMs` sin cambios
 * se escribe en la URL con `replace`, y si la URL cambia desde fuera (botón atrás, un enlace) el texto se
 * sincroniza. `debounced` es lo que debe usarse para consultar.
 */
export function useUrlSearchText(param: string, delayMs = 300) {
  const [params, setParams] = useSearchParams()
  const urlValue = params.get(param) ?? ''
  const [text, setText] = useState(urlValue)
  const debounced = useDebouncedValue(text, delayMs)

  // Último valor que sabemos que está en la URL: distingue «la URL cambió por mí» de «cambió desde fuera».
  const synced = useRef(urlValue)

  useEffect(() => {
    if (urlValue === synced.current) return
    synced.current = urlValue
    setText(urlValue)
  }, [urlValue])

  useEffect(() => {
    if (debounced === synced.current) return
    synced.current = debounced
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous)
        if (debounced) next.set(param, debounced)
        else next.delete(param)
        return next
      },
      { replace: true },
    )
  }, [debounced, param, setParams])

  return { text, setText, debounced }
}
