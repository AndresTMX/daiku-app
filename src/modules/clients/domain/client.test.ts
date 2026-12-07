import { describe, expect, it } from 'vitest'
import {
  clientsListPath,
  parseAddressForm,
  parseClientForm,
  parseClientTab,
  parseCommentForm,
  parseContactForm,
  toClientsPage,
} from './client'

describe('parseClientForm', () => {
  it('acepta nombre y tipo, recortando espacios', () => {
    expect(parseClientForm({ kind: 'company', name: '  Muebles SA  ' })).toEqual({ ok: true, value: { kind: 'company', name: 'Muebles SA' } })
  })
  it('exige nombre y un tipo conocido', () => {
    const r = parseClientForm({ kind: 'alien', name: '   ' })
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['kind', 'name'])
  })
})

describe('parseContactForm', () => {
  const base = { name: 'Ana', phone: '', email: '', roles: [], isPrimary: false }
  it('vacíos pasan a null y los roles desconocidos se descartan', () => {
    expect(parseContactForm({ ...base, phone: ' 555 ', roles: ['pays', 'boss'] })).toEqual({
      ok: true,
      value: { name: 'Ana', phone: '555', email: null, roles: ['pays'], isPrimary: false },
    })
  })
  it('rechaza correo inválido y nombre vacío', () => {
    const r = parseContactForm({ ...base, name: ' ', email: 'no-es-correo' })
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['email', 'name'])
  })
})

describe('parseAddressForm', () => {
  const base = { label: '', street: 'Calle 1', neighborhood: '', city: '', state: '', postalCode: '', reference: '' }
  it('la etiqueta vacía pasa a «Principal» y los campos vacíos a null', () => {
    const r = parseAddressForm(base)
    expect(r.ok && r.value).toMatchObject({ label: 'Principal', street: 'Calle 1', city: null })
  })
  it('exige calle', () => {
    expect(parseAddressForm({ ...base, street: '  ' })).toEqual({ ok: false, errors: { street: expect.any(String) } })
  })
})

describe('parseCommentForm', () => {
  it('exige categoría y texto', () => {
    const r = parseCommentForm({ category: '', body: ' ' })
    expect(!r.ok && Object.keys(r.errors).sort()).toEqual(['body', 'category'])
  })
  it('acepta un comentario válido', () => {
    expect(parseCommentForm({ category: 'general', body: ' Hola ' })).toEqual({ ok: true, value: { category: 'general', body: 'Hola' } })
  })
})

describe('parseClientTab', () => {
  it('lo desconocido o ausente cae en la primera pestaña', () => {
    expect(parseClientTab(null)).toBe('contacts')
    expect(parseClientTab('hack')).toBe('contacts')
    expect(parseClientTab('comments')).toBe('comments')
  })
})

describe('toClientsPage', () => {
  const row = (n: number) => ({ id: `id-${n}`, kind: 'individual' as const, name: `Cliente ${n}`, active: true, createdAt: '2026-01-01' })

  it('con limit + 1 filas muestra limit y deja el cursor en la última mostrada', () => {
    const page = toClientsPage([row(1), row(2), row(3)], 2)
    expect(page.items.map((c) => c.id)).toEqual(['id-1', 'id-2'])
    expect(page.nextCursor).toEqual({ name: 'Cliente 2', id: 'id-2' })
  })

  it('con limit filas o menos no hay más páginas', () => {
    expect(toClientsPage([row(1), row(2)], 2).nextCursor).toBeNull()
    expect(toClientsPage([row(1)], 2).nextCursor).toBeNull()
  })

  it('sin filas devuelve una página vacía sin cursor', () => {
    expect(toClientsPage([], 50)).toEqual({ items: [], nextCursor: null, total: null })
  })

  it('conserva el total que trae la primera página', () => {
    expect(toClientsPage([row(1)], 50, 120).total).toBe(120)
  })
})

describe('clientsListPath', () => {
  it('vuelve al listado con la búsqueda guardada en el state', () => {
    expect(clientsListPath({ list: '?q=arbol+nandu&archivados=1' })).toBe('/ventas/clientes?q=arbol+nandu&archivados=1')
  })

  it('ignora un state ausente, de otro tipo o que no sea una query string', () => {
    expect(clientsListPath(null)).toBe('/ventas/clientes')
    expect(clientsListPath({ list: 5 })).toBe('/ventas/clientes')
    expect(clientsListPath({ list: 'https://evil.test' })).toBe('/ventas/clientes')
    expect(clientsListPath('?q=x')).toBe('/ventas/clientes')
  })
})
