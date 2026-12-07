import { api } from '../store/api'
import type { PermissionKey } from './access'
import { fetchMyPermissions } from './fetchMyPermissions'

export const permissionsApi = api.injectEndpoints({
  endpoints: (build) => ({
    myPermissions: build.query<PermissionKey[], void>({
      queryFn: fetchMyPermissions,
      providesTags: ['Permissions'],
    }),
  }),
})

export const { useMyPermissionsQuery } = permissionsApi
