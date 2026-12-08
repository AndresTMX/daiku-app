/**
 * Saneamiento y validación de texto capturado. Puro y sin dependencias: lo usan los parsers de formularios.
 * Regla general: se normaliza lo que se puede (espacios, mayúsculas del correo, formato del teléfono) y se rechaza
 * el resto con un mensaje; la BD repite lo esencial con CHECK porque el cliente no es una barrera.
 * Los nombres NO se pasan a minúsculas: se perdería «S.A. de C.V.», «Dr.» o «Ñandú»; solo el correo va en minúsculas.
 */

export type Checked<T> = { ok: true; value: T } | { ok: false; error: string }

/** NFC, sin caracteres de control y con los espacios colapsados. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFC')
    .replace(/[\p{Cc}\p{Cf}]/gu, ' ')
    .replace(/\s+/gu, ' ')
    .trim()
}

/** Como `normalizeText` pero conserva los saltos de línea (campos de varias líneas). */
export function normalizeMultiline(value: string): string {
  return value
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{C}\n]/gu, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Letras (con acentos), dígitos, espacio y la puntuación de razones sociales y calles: . , ' ’ & ( ) - / # ° ª */
const NAME_CHARS = /^[\p{L}\p{M}\p{N} .,'’&()\-/#°ª]+$/u
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u

export interface TextRule {
  /** Nombre del campo para el mensaje: «el nombre», «la calle». */
  what: string
  max: number
}

/** Texto corto de un solo renglón: nombres, calles, colonias, ciudades. */
export function checkName(raw: string, rule: TextRule): Checked<string> {
  const value = normalizeText(raw)
  if (value.length > rule.max) return { ok: false, error: `${capitalize(rule.what)} admite hasta ${rule.max} caracteres.` }
  if (value && (!NAME_CHARS.test(value) || !HAS_LETTER_OR_DIGIT.test(value))) {
    return { ok: false, error: `${capitalize(rule.what)} solo admite letras, números, espacios y . , ' & ( ) - / #` }
  }
  return { ok: true, value }
}

/** Números exterior e interior: «123», «12-B», «S/N». */
export function checkStreetNumber(raw: string): Checked<string> {
  const value = normalizeText(raw)
  if (value.length > 20) return { ok: false, error: 'El número admite hasta 20 caracteres.' }
  if (value && !/^[\p{L}\p{N} ./-]+$/u.test(value)) return { ok: false, error: 'El número solo admite letras, dígitos, espacio, . - y /' }
  return { ok: true, value }
}

const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/

/** Correo en minúsculas, sin espacios y con forma usuario@dominio.tld. Vacío es válido (campo opcional). */
export function checkEmail(raw: string): Checked<string> {
  const value = raw.normalize('NFC').trim().toLowerCase()
  if (value.length > 254) return { ok: false, error: 'El correo admite hasta 254 caracteres.' }
  if (value && (!EMAIL.test(value) || value.includes('..'))) return { ok: false, error: 'Correo no válido (ejemplo: nombre@dominio.com).' }
  return { ok: true, value }
}

/**
 * Teléfono: acepta espacios, guiones, puntos y paréntesis al escribir y guarda un formato único.
 * Nacional de 10 dígitos → «55 1234 5678» (lada de 2 dígitos: 55, 33, 81) o «442 123 4567»; internacional con «+» → «+521234567890».
 */
export function checkPhone(raw: string): Checked<string> {
  const value = raw.trim()
  if (!value) return { ok: true, value: '' }
  if (!/^\+?[\d\s().-]+$/.test(value) || value.indexOf('+') > 0) {
    return { ok: false, error: 'El teléfono solo admite dígitos, espacios, guiones, paréntesis y «+» al inicio.' }
  }
  const digits = value.replace(/\D/g, '')
  if (value.startsWith('+')) {
    return digits.length >= 8 && digits.length <= 15 ? { ok: true, value: `+${digits}` } : { ok: false, error: 'Con «+» escribe de 8 a 15 dígitos con código de país.' }
  }
  if (digits.length !== 10) return { ok: false, error: 'Escribe 10 dígitos (ejemplo: 55 1234 5678) o usa «+» con código de país.' }
  const area2 = ['55', '33', '81'].includes(digits.slice(0, 2))
  return { ok: true, value: area2 ? `${digits.slice(0, 2)} ${digits.slice(2, 6)} ${digits.slice(6)}` : `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` }
}

/** Código postal mexicano: 5 dígitos. Vacío es válido. */
export function checkPostalCode(raw: string): Checked<string> {
  const value = raw.trim()
  return value === '' || /^\d{5}$/.test(value) ? { ok: true, value } : { ok: false, error: 'El código postal tiene 5 dígitos.' }
}

/** Texto de varias líneas con tope. */
export function checkMultiline(raw: string, rule: TextRule): Checked<string> {
  const value = normalizeMultiline(raw)
  return value.length > rule.max ? { ok: false, error: `${capitalize(rule.what)} admite hasta ${rule.max} caracteres.` } : { ok: true, value }
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)
