import type { AppDispatch } from '../../../core/store/store'
import type { FunctionFailure } from '../../../shared/utils/functionError'
import type { Credentials, CreateUserInput } from '../domain/userAdmin'
import * as service from '../infrastructure/usersService'
import { usersAPI } from './usersAPI'

export type CredentialsResult = { ok: true; credentials: Credentials } | { ok: false; error: FunctionFailure }

/**
 * Alta y restablecimiento van como thunks, no como mutaciones de RTK Query: una mutación guarda su resultado en la
 * caché (`data`, accesible con selectores y devtools) y aquí viaja una contraseña temporal. El thunk la devuelve
 * solo a quien lo llamó (el `useState` del drawer) y lo único que toca el store es invalidar el listado.
 */
export const createUserAction =
  (input: CreateUserInput) =>
  async (dispatch: AppDispatch): Promise<CredentialsResult> => {
    const result = await service.createUser(input)
    if ('error' in result) return { ok: false, error: result.error }
    dispatch(usersAPI.util.invalidateTags([{ type: 'Users', id: 'LIST' }]))
    return { ok: true, credentials: { email: result.data.email, temporaryPassword: result.data.temporary_password } }
  }

export const resetPasswordAction =
  (user: { id: string; email: string }) =>
  async (dispatch: AppDispatch): Promise<CredentialsResult> => {
    const result = await service.resetUserPassword(user.id)
    if ('error' in result) return { ok: false, error: result.error }
    dispatch(usersAPI.util.invalidateTags([{ type: 'Users', id: user.id }, { type: 'Users', id: 'LIST' }]))
    return { ok: true, credentials: { email: user.email, temporaryPassword: result.data.temporary_password } }
  }
