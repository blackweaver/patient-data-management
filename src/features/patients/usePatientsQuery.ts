import { useInfiniteQuery } from '@tanstack/react-query'
import { getPatients, PATIENTS_PAGE_SIZE } from './patients.api'

export const usePatientsQuery = () =>
  useInfiniteQuery({
    queryKey: ['patients', { pageSize: PATIENTS_PAGE_SIZE }],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) =>
      getPatients({ page: pageParam, limit: PATIENTS_PAGE_SIZE, signal }),
    getNextPageParam: (lastPage, _pages, lastPageParam) =>
      lastPage.length === PATIENTS_PAGE_SIZE ? lastPageParam + 1 : undefined,
  })
