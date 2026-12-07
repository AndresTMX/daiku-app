/** Iniciales para el avatar: primera letra de las dos primeras palabras, en mayúsculas («Ada Admin» → «AA»). */
export function initialsOf(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toUpperCase() ?? '')
  return letters.join('') || '?'
}

/** Tono (0–359) estable para un nombre: la misma persona siempre tiene el mismo color, sin guardar nada. */
export function hueOf(name: string): number {
  let hash = 0
  for (const char of name.trim().toLowerCase()) hash = (hash * 31 + char.charCodeAt(0)) % 360
  return hash
}
