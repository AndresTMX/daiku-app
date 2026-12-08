import { api, injectOptions } from '../../../core/store/api'
import type { DirectoryUser } from '../domain/user'
import type { AccountUser } from '../domain/userAccount'
import * as service from '../infrastructure/usersService'

export const usersAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    userDirectory: build.query<DirectoryUser[], void>({
      queryFn: service.listUserDirectory,
      providesTags: [{ type: 'Users', id: 'LIST' }],
    }),
    accountUsers: build.query<AccountUser[], void>({
      queryFn: service.listAccountUsers,
      providesTags: (result) => [
        { type: 'Users', id: 'LIST' },
        ...(result ?? []).map((u) => ({ type: 'Users' as const, id: u.id })),
      ],
    }),
    roles: build.query<service.RoleOption[], void>({
      queryFn: service.listRoles,
    }),
    // Suspender/reactivar no devuelve nada sensible, así que puede ser una mutación normal.
    // (El alta y el restablecimiento devuelven una contraseña: van como thunks en `userAdminActions.ts`.)
    setUserActive: build.mutation<{ user_id: string; active: boolean }, { userId: string; active: boolean }>({
      queryFn: async ({ userId, active }) => {
        const result = await service.setUserActive(userId, active)
        return 'error' in result ? { error: { message: result.error.message, code: result.error.key } } : result
      },
      invalidatesTags: (_result, _error, { userId }) => [
        { type: 'Users', id: userId },
        { type: 'Users', id: 'LIST' },
      ],
    }),
  }),
})

export const { useUserDirectoryQuery, useAccountUsersQuery, useRolesQuery, useSetUserActiveMutation } = usersAPI
