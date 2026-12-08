import { api, injectOptions } from '../../../core/store/api'
import type { Project, ProjectStatus, ProjectVisit, StatusHistoryEntry } from '../domain/project'
import type { ProjectsCursor, ProjectsFilters, ProjectsPage } from '../domain/projectList'
import * as service from '../infrastructure/projectsService'

/** Todo se etiqueta con el id del proyecto: «Actualizar» y las altas invalidan `{ type: 'Projects', id }`. */
export const projectsAPI = api.injectEndpoints({
  ...injectOptions,
  endpoints: (build) => ({
    /** Listado paginado por cursor: cada combinación de búsqueda y filtros es su propia caché. */
    projects: build.infiniteQuery<ProjectsPage, ProjectsFilters, ProjectsCursor | null>({
      infiniteQueryOptions: {
        initialPageParam: null,
        getNextPageParam: (lastPage) => lastPage.nextCursor,
      },
      queryFn: ({ queryArg, pageParam }) => service.searchProjects({ ...queryArg, cursor: pageParam }),
      providesTags: (result) => [
        { type: 'Projects', id: 'LIST' },
        ...(result?.pages ?? []).flatMap((page) => page.items).map(({ id }) => ({ type: 'Projects' as const, id })),
      ],
    }),
    project: build.query<Project, string>({
      queryFn: service.getProject,
      providesTags: (_result, _error, id) => [{ type: 'Projects', id }],
    }),
    projectStatuses: build.query<ProjectStatus[], void>({
      queryFn: service.listProjectStatuses,
    }),
    projectHistory: build.query<StatusHistoryEntry[], string>({
      queryFn: service.listStatusHistory,
      providesTags: (_result, _error, id) => [{ type: 'Projects', id }],
    }),
    projectVisits: build.query<ProjectVisit[], string>({
      queryFn: service.listProjectVisits,
      providesTags: (_result, _error, id) => [{ type: 'Projects', id }],
    }),
  }),
})

export const { useProjectsInfiniteQuery, useProjectQuery, useProjectStatusesQuery, useProjectHistoryQuery, useProjectVisitsQuery } = projectsAPI
