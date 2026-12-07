import { api, injectOptions } from '../../../core/store/api'
import type {
  AddressInput,
  Client,
  ClientAddress,
  ClientComment,
  ClientContact,
  ClientsCursor,
  ClientsPage,
  CommentCategory,
  ContactInput,
  ContactRelationship,
} from '../domain/client'
import { subscribeToClientChanges } from '../infrastructure/clientsRealtime'
import * as service from '../infrastructure/clientsService'

/** Las listas hijas se etiquetan con el id del cliente; el listado y el detalle, con `id` y `'LIST'`. */
export const clientsAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    /** Listado paginado por cursor: cada búsqueda es su propia caché y `fetchNextPage` agrega páginas a ella. */
    clients: build.infiniteQuery<ClientsPage, { search: string; includeInactive: boolean }, ClientsCursor | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
      queryFn: ({ queryArg, pageParam }) => service.searchClients({ ...queryArg, cursor: pageParam }),
      providesTags: (result) => [
        { type: 'Clients', id: 'LIST' },
        ...(result?.pages ?? []).flatMap((page) => page.items).map(({ id }) => ({ type: 'Clients' as const, id })),
      ],
      // Realtime solo invalida: otra sesión creó o cambió un cliente y el listado se vuelve a pedir.
      async onCacheEntryAdded(_arg, { dispatch, cacheDataLoaded, cacheEntryRemoved }) {
        try {
          await cacheDataLoaded
        } catch {
          return
        }
        const unsubscribe = subscribeToClientChanges(({ ids, listChanged }) => {
          dispatch(
            api.util.invalidateTags([
              ...(listChanged ? [{ type: 'Clients' as const, id: 'LIST' }] : []),
              ...ids.map((id) => ({ type: 'Clients' as const, id })),
            ]),
          )
        })
        await cacheEntryRemoved
        unsubscribe()
      },
    }),
    /** Coincidencias para el selector con búsqueda (`ClientPicker`). */
    clientOptions: build.query<Client[], string>({
      queryFn: service.searchClientOptions,
      providesTags: [{ type: 'Clients', id: 'LIST' }],
    }),
    client: build.query<Client, string>({
      queryFn: service.getClient,
      providesTags: (_result, _error, id) => [{ type: 'Clients', id }],
    }),
    createClient: build.mutation<string, { kind: string; name: string }>({
      queryFn: service.createClient,
      invalidatesTags: [{ type: 'Clients', id: 'LIST' }],
    }),
    setClientActive: build.mutation<null, { id: string; active: boolean }>({
      queryFn: ({ id, active }) => service.setClientActive(id, active),
      invalidatesTags: (_result, _error, { id }) => [{ type: 'Clients', id }, { type: 'Clients', id: 'LIST' }],
    }),

    contacts: build.query<ClientContact[], string>({
      queryFn: service.listContacts,
      providesTags: (_result, _error, clientId) => [{ type: 'ClientContacts', id: clientId }],
    }),
    addContact: build.mutation<string, { clientId: string; input: ContactInput }>({
      queryFn: ({ clientId, input }) => service.addContact(clientId, input),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientContacts', id: clientId }],
    }),
    updateContact: build.mutation<null, { clientId: string; contactId: string; input: ContactInput }>({
      queryFn: ({ contactId, input }) => service.updateContact(contactId, input),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientContacts', id: clientId }],
    }),
    contactRelationships: build.query<ContactRelationship[], void>({
      queryFn: service.listContactRelationships,
      providesTags: ['ContactRelationships'],
    }),
    setPrimaryContact: build.mutation<null, { clientId: string; contactId: string }>({
      queryFn: ({ contactId }) => service.setPrimaryContact(contactId),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientContacts', id: clientId }],
    }),
    setContactActive: build.mutation<null, { clientId: string; contactId: string; active: boolean }>({
      queryFn: ({ contactId, active }) => service.setContactActive(contactId, active),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientContacts', id: clientId }],
    }),

    addresses: build.query<ClientAddress[], string>({
      queryFn: service.listAddresses,
      providesTags: (_result, _error, clientId) => [{ type: 'ClientAddresses', id: clientId }],
    }),
    addAddress: build.mutation<string, { clientId: string; input: AddressInput }>({
      queryFn: ({ clientId, input }) => service.addAddress(clientId, input),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientAddresses', id: clientId }],
    }),
    updateAddress: build.mutation<null, { clientId: string; addressId: string; input: AddressInput }>({
      queryFn: ({ addressId, input }) => service.updateAddress(addressId, input),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientAddresses', id: clientId }],
    }),
    setAddressActive: build.mutation<null, { clientId: string; addressId: string; active: boolean }>({
      queryFn: ({ addressId, active }) => service.setAddressActive(addressId, active),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientAddresses', id: clientId }],
    }),

    commentCategories: build.query<CommentCategory[], void>({
      queryFn: service.listCommentCategories,
      providesTags: ['CommentCategories'],
    }),
    comments: build.query<ClientComment[], string>({
      queryFn: service.listComments,
      providesTags: (_result, _error, clientId) => [{ type: 'ClientComments', id: clientId }],
    }),
    addComment: build.mutation<string, { clientId: string; input: { category: string; body: string } }>({
      queryFn: ({ clientId, input }) => service.addComment(clientId, input),
      invalidatesTags: (_result, _error, { clientId }) => [{ type: 'ClientComments', id: clientId }],
    }),
  }),
})

export const {
  useClientsInfiniteQuery,
  useClientOptionsQuery,
  useClientQuery,
  useCreateClientMutation,
  useSetClientActiveMutation,
  useContactsQuery,
  useAddContactMutation,
  useUpdateContactMutation,
  useContactRelationshipsQuery,
  useSetPrimaryContactMutation,
  useSetContactActiveMutation,
  useAddressesQuery,
  useAddAddressMutation,
  useUpdateAddressMutation,
  useSetAddressActiveMutation,
  useCommentCategoriesQuery,
  useCommentsQuery,
  useAddCommentMutation,
} = clientsAPI
