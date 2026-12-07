import { api, injectOptions } from '../../../core/store/api'
import type { Branch, BranchChanges } from '../domain/branch'
import { listBranches, updateBranch } from '../infrastructure/branchesService'

export const branchesAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    branches: build.query<Branch[], void>({
      queryFn: listBranches,
      providesTags: (result) => [
        { type: 'Branches', id: 'LIST' },
        ...(result ?? []).map(({ id }) => ({ type: 'Branches' as const, id })),
      ],
    }),
    updateBranch: build.mutation<Branch, { id: string; changes: BranchChanges }>({
      queryFn: ({ id, changes }) => updateBranch(id, changes),
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Branches', id },
        { type: 'Branches', id: 'LIST' },
      ],
    }),
  }),
})

export const { useBranchesQuery, useUpdateBranchMutation } = branchesAPI
