import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'

/** Error normalizado de las consultas: el acceso a datos ya viene resuelto por el cliente de Supabase. */
export interface ApiError {
  message: string
  code?: string
}

/**
 * API base de RTK Query. Cada módulo añade sus endpoints con `api.injectEndpoints`. Los datos no tienen
 * baseQuery HTTP: cada endpoint usa `queryFn` y llama a una función de `infrastructure/`.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<ApiError>(),
  tagTypes: ['Permissions', 'Branches'],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: () => ({}),
})
