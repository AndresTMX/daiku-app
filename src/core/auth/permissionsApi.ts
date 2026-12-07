import { api, injectOptions } from '../store/api'
import type { PermissionKey } from './access'
import { fetchMyPermissions } from './fetchMyPermissions'

export const permissionsApi = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    myPermissions: build.query<PermissionKey[], void>({
      queryFn: fetchMyPermissions,
      providesTags: ['Permissions'],
    }),
  }),
})

export const { useMyPermissionsQuery } = permissionsApi
