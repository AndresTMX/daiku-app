import { skipToken } from '@reduxjs/toolkit/query'
import { useState } from 'react'
import { useAddressesQuery, type ClientAddress } from '../../../clients'
import { AddressFields } from '../components/AddressFields'
import { OptionSelect, type Option } from '../components/OptionSelect'

const OTHER = '__other__'

const describe = (address: ClientAddress) => [address.label, address.street, address.neighborhood].filter(Boolean).join(' · ')

/**
 * ¿Dónde es el levantamiento? Con un cliente existente se elige uno de sus domicilios (el principal por defecto)
 * o se captura otro; sin cliente existente se captura el domicilio. Se vuelve a montar al cambiar de cliente.
 */
export function SurveyPlace({ clientId }: { clientId: string | null }) {
  const { data } = useAddressesQuery(clientId ?? skipToken)
  const addresses = (data ?? []).filter((address) => address.active)
  const [choice, setChoice] = useState<string | null>(null)

  if (clientId === null) return <AddressFields prefix="survey" />

  const options: Option[] = [...addresses.map((address) => ({ id: address.id, label: describe(address) })), { id: OTHER, label: 'Otro domicilio…' }]
  const selected = choice ?? addresses[0]?.id ?? OTHER

  return (
    <>
      <OptionSelect label="Domicilio del cliente" name="surveyAddress" options={options} value={selected} onChange={setChoice} />
      {selected === OTHER && <AddressFields prefix="survey" />}
    </>
  )
}
