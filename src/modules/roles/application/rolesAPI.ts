import { api, injectOptions } from '../../../core/store/api'
import type { RoleOverview } from '../domain/role'
import * as service from '../infrastructure/rolesService'

export const rolesAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    rolesOverview: build.query<RoleOverview[], void>({
      queryFn: service.listRolesOverview,
    }),
  }),
})

export const { useRolesOverviewQuery } = rolesAPI
