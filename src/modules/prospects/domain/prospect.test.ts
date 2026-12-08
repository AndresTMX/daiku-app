import { describe, expect, it } from 'vitest'
import { MAIN, OTHER, parseProspectForm } from './prospect'

const BRANCH = '00000000-0000-0000-0000-0000000000b1'
const base = { projectName: 'Cocina', branch: BRANCH }

describe('parseProspectForm', () => {
  it('con un cliente existente y sin levantamiento arma el mínimo', () => {
    const r = parseProspectForm(base, { mode: 'existing', clientId: 'c1' })
    expect(r).toEqual({ ok: true, payload: { branch_id: BRANCH, name: 'Cocina', description: null, client: { id: 'c1' } } })
  })

  it('exige proyecto, sucursal y cliente', () => {
    const r = parseProspectForm({}, { mode: 'existing', clientId: null })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['branch', 'client', 'projectName'])
  })

  it('un cliente nuevo valida su nombre y su contacto principal', () => {
    const r = parseProspectForm({ ...base, newClientName: '', newClientKind: 'individual', newClientContactName: 'Ana', newClientContactPhone: 'abc' }, { mode: 'new', clientId: null })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(['newClientContactPhone', 'newClientName'])
  })

  it('la fecha y la hora van juntas y piden responsable', () => {
    const r = parseProspectForm({ ...base, surveyDate: '2026-12-10' }, { mode: 'existing', clientId: 'c1' })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(Object.keys(r.errors)).toEqual(expect.arrayContaining(['surveyTime', 'surveyOwner']))
  })

  it('un levantamiento con cliente nuevo usa su contacto principal y el domicilio capturado', () => {
    const r = parseProspectForm(
      {
        ...base,
        newClientName: '  Ana  Pérez ',
        newClientKind: 'individual',
        newClientContactName: 'Ana Pérez',
        newClientContactPhone: '(55) 1234-5678',
        newClientContactEmail: 'ANA@Example.com',
        surveyDate: '2026-12-10',
        surveyTime: '10:00',
        surveyOwner: 'u1',
        surveyContact: MAIN,
        surveyStreet: 'Calle Prueba',
        surveyExteriorNumber: '12',
      },
      { mode: 'new', clientId: null },
    )
    expect(r.ok).toBe(true)
    if (r.ok) {
      expect(r.payload.client).toEqual({ name: 'Ana Pérez', kind: 'individual' })
      expect(r.payload.main_contact).toMatchObject({ phone: '55 1234 5678', email: 'ana@example.com' })
      expect(r.payload.address).toMatchObject({ street: 'Calle Prueba', exterior_number: '12' })
      expect(r.payload.survey).toMatchObject({ local_starts_at: '2026-12-10T10:00', responsible_id: 'u1', contact: { main: true } })
    }
  })

  it('con un cliente existente elige domicilio y contacto por id, u otro capturado', () => {
    const fields = { ...base, surveyDate: '2026-12-10', surveyTime: '10:00', surveyOwner: 'u1' }
    const byId = parseProspectForm({ ...fields, surveyAddress: 'a1', surveyContact: 'k1' }, { mode: 'existing', clientId: 'c1' })
    expect(byId.ok && byId.payload).toMatchObject({ address: { id: 'a1' }, survey: { contact: { id: 'k1' } } })
    const other = parseProspectForm(
      { ...fields, surveyAddress: OTHER, surveyStreet: 'Calle Nueva', surveyContact: OTHER, surveyContactName: 'Luis', surveyContactPhone: '5512345678' },
      { mode: 'existing', clientId: 'c1' },
    )
    expect(other.ok && other.payload).toMatchObject({ address: { street: 'Calle Nueva' }, survey: { contact: { name: 'Luis', phone: '55 1234 5678' } } })
  })

  it('con levantamiento el domicilio es obligatorio', () => {
    const r = parseProspectForm({ ...base, surveyDate: '2026-12-10', surveyTime: '10:00', surveyOwner: 'u1' }, { mode: 'existing', clientId: 'c1', })
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.surveyStreet).toBeDefined()
  })
})
