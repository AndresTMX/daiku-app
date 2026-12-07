import { RouterProvider as HeroUIRouterProvider } from '@heroui/react'
import { Outlet, useHref, useNavigate } from 'react-router'
import { AuthProvider } from '../core/auth/AuthProvider'

/**
 * Raíz de todas las rutas: sesión y navegación de HeroUI. Va dentro del router porque `AuthProvider`
 * navega al cerrar sesión. Con el proveedor de HeroUI, los `href` de `Link` y `Dropdown.Item` navegan
 * con React Router sin recargar, también en las pantallas de acceso.
 */
export function AuthRoot() {
  const navigate = useNavigate()
  return (
    <AuthProvider>
      <HeroUIRouterProvider navigate={navigate} useHref={useHref}>
        <Outlet />
      </HeroUIRouterProvider>
    </AuthProvider>
  )
}
