import { Link } from 'react-router'
import { hueOf, initialsOf } from '../utils/personAvatar'

const SIZES = {
  sm: 'size-6 text-[0.65rem]',
  md: 'size-8 text-xs',
  lg: 'size-10 text-sm',
} as const

interface PersonAvatarProps {
  /** Nombre de la persona o la entidad: de él salen las iniciales, el color y la etiqueta accesible. */
  name: string
  /** Con `to` el avatar es un enlace (al perfil); sin él es solo una imagen decorativa con nombre. */
  to?: string
  size?: keyof typeof SIZES
  className?: string
}

/**
 * Avatar con iniciales y un color estable por nombre. Es de uso general (autores, responsables, clientes): quien
 * lo usa decide a dónde lleva con `to`, así que no conoce las rutas de ningún módulo.
 */
export function PersonAvatar({ name, to, size = 'md', className = '' }: PersonAvatarProps) {
  const hue = hueOf(name)
  const style = { backgroundColor: `hsl(${hue} 60% 90%)`, color: `hsl(${hue} 55% 28%)` }
  const base = `inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold ${SIZES[size]} ${className}`

  if (to) {
    return (
      <Link
        aria-label={`Perfil de ${name}`}
        className={`${base} outline-none transition-shadow focus-visible:ring-2 focus-visible:ring-accent hover:ring-2 hover:ring-accent/40`}
        style={style}
        to={to}
      >
        {initialsOf(name)}
      </Link>
    )
  }
  return (
    <span aria-label={name} className={base} role="img" style={style}>
      {initialsOf(name)}
    </span>
  )
}
