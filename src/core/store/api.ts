import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react'

/** Error normalizado de las consultas: el acceso a datos ya viene resuelto por el cliente de Supabase. */
export interface ApiError {
  message: string
  code?: string
}

/**
 * Opciones de `injectEndpoints` para todos los módulos. Con HMR, RTK ignora un endpoint que ya existe con el mismo
 * nombre: si cambia de `query` a `infiniteQuery`, el hook nuevo no se genera y la pantalla falla con
 * «use…Query is not a function» hasta recargar. Solo en desarrollo (`import.meta.hot`) se reemplaza el endpoint;
 * en producción no hay HMR y un nombre repetido sigue siendo un descuido que no se debe pisar en silencio.
 */
export const injectOptions = { overrideExisting: Boolean(import.meta.hot) }

/**
 * API base de RTK Query. Cada módulo añade sus endpoints con `api.injectEndpoints`. Los datos no tienen
 * baseQuery HTTP: cada endpoint usa `queryFn` y llama a una función de `infrastructure/`.
 */
export const api = createApi({
  reducerPath: 'api',
  baseQuery: fakeBaseQuery<ApiError>(),
  tagTypes: ['Permissions', 'Branches', 'Users', 'Clients', 'ClientContacts', 'ContactRelationships', 'ClientAddresses', 'ClientComments', 'CommentCategories', 'Projects'],
  refetchOnFocus: true,
  refetchOnReconnect: true,
  endpoints: () => ({}),
})
