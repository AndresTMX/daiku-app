import { api, injectOptions } from '../../../core/store/api'
import type { ProspectPayload } from '../domain/prospect'
import * as service from '../infrastructure/prospectsService'

export const prospectsAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    createProspect: build.mutation<string, ProspectPayload>({
      queryFn: async (payload) => service.createProspect(payload),
      // Puede crear cliente, contacto y domicilio además del proyecto.
      invalidatesTags: ['Clients', 'ClientContacts', 'ClientAddresses'],
    }),
  }),
})

export const { useCreateProspectMutation } = prospectsAPI
