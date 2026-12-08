/**
 * Valida el parámetro `next` de un redirect: solo rutas internas de la app. Rechaza URLs absolutas,
 * `//host`, barras invertidas, caracteres de control y las pantallas de auth (evita bucles).
 */
export function safeNextPath(raw: string | null | undefined, fallback = '/'): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return fallback
  for (const ch of raw) {
    const code = ch.charCodeAt(0)
    if (ch === '\\' || code < 0x20 || code === 0x7f) return fallback
  }
  if (raw === '/auth' || raw.startsWith('/auth/')) return fallback
  // El cambio obligatorio de contraseña tampoco es un destino (evita el bucle con su propio guard).
  if (raw === '/cambiar-contrasena' || raw.startsWith('/cambiar-contrasena?')) return fallback
  try {
    if (new URL(raw, 'http://app.invalid').origin !== 'http://app.invalid') return fallback
  } catch {
    return fallback
  }
  return raw
}
