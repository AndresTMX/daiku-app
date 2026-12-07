import { api, injectOptions } from '../../../core/store/api'
import type { DirectoryUser } from '../domain/user'
import * as service from '../infrastructure/usersService'

export const usersAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    userDirectory: build.query<DirectoryUser[], void>({
      queryFn: service.listUserDirectory,
      providesTags: [{ type: 'Users', id: 'LIST' }],
    }),
  }),
})

export const { useUserDirectoryQuery } = usersAPI
