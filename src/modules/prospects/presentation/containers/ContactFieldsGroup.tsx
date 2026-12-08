import { useState } from 'react'
import { useContactRelationshipsQuery } from '../../../clients'
import { ContactFields } from '../components/ContactFields'

/** `ContactFields` con el catálogo de relaciones cargado y su selección propia. */
export function ContactFieldsGroup({ prefix }: { prefix: string }) {
  const { data = [] } = useContactRelationshipsQuery()
  const [relationship, setRelationship] = useState<string | null>(null)
  return (
    <ContactFields
      prefix={prefix}
      relationship={relationship}
      relationships={data.map((item) => ({ id: item.code, label: item.name }))}
      onRelationshipChange={setRelationship}
    />
  )
}
