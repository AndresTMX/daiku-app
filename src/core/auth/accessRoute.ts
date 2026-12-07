import type { LoaderFunction, RouteObject } from 'react-router'
import type { Access, RouteHandle } from './access'
import { requireAccess } from './requireAccess'

type RouteInput = Omit<RouteObject, 'handle' | 'loader'> & { loader?: LoaderFunction }

/**
 * Única forma de declarar una ruta de la app: el `access` es obligatorio (fail-closed), queda en
 * `handle` y se aplica como guard en el `loader`. Un `loader` propio corre después del guard.
 */
export function accessRoute(access: Access, route: RouteInput): RouteObject {
  const guard = requireAccess(access)
  const own = route.loader
  return {
    // El guard depende de la sesión y de la ruta, no de la query string: un buscador que escribe en la URL en cada
    // pausa no debe volver a ejecutar `getClaims` y los permisos. Si la ruta pide otra cosa, se respeta.
    shouldRevalidate: ({ currentUrl, nextUrl, defaultShouldRevalidate }) =>
      currentUrl.pathname === nextUrl.pathname && currentUrl.search !== nextUrl.search ? false : defaultShouldRevalidate,
    ...route,
    handle: { access } satisfies RouteHandle,
    loader: async (args, ctx) => {
      await guard(args, ctx)
      return own ? own(args, ctx) : null
    },
  } as RouteObject
}
