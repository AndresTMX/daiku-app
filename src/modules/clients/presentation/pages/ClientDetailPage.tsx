import { useParams } from 'react-router'
import { ClientDetail } from '../containers/ClientDetail'

export function ClientDetailPage() {
  const { clientId } = useParams()
  return <ClientDetail clientId={clientId ?? ''} />
}
