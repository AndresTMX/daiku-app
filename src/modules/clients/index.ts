export { clientsRoutes } from './router'
export { ClientPicker } from './presentation/containers/ClientPicker'
export { useAddressesQuery, useContactRelationshipsQuery, useContactsQuery } from './application/clientsAPI'
export { CLIENTS_PATH, CLIENT_KINDS, CLIENT_KIND_LABELS, formatStreet, isMapsUrl, parseAddressForm, parseClientForm, parseContactForm, type Client, type ClientAddress, type ClientContact } from './domain/client'
