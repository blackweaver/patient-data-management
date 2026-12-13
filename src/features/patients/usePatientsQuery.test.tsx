import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../app/queryClient'
import { PATIENTS_PAGE_SIZE } from './patients.api'
import { patientFixture } from './patients.fixtures'
import { usePatientsQuery } from './usePatientsQuery'

const fetchMock = vi.fn<typeof fetch>()
let queryClient: QueryClient

beforeEach(() => {
  queryClient = createQueryClient()
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('VITE_PATIENTS_URL', 'https://patients.example.test/users')
})

afterEach(() => {
  queryClient.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

const Wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
)

const fullPage = Array.from({ length: PATIENTS_PAGE_SIZE }, (_, index) => ({
  ...patientFixture,
  id: `remote-${index}`,
}))

describe('usePatientsQuery', () => {
  it.each([
    ['a short page', [patientFixture]],
    ['an empty page after an exact multiple', []],
  ])('advances after a full page and stops at %s', async (_name, lastPage) => {
    fetchMock
      .mockResolvedValueOnce(Response.json(fullPage))
      .mockResolvedValueOnce(Response.json(lastPage))
    const { result } = renderHook(usePatientsQuery, { wrapper: Wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.hasNextPage).toBe(true)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await act(async () => {
      await result.current.fetchNextPage()
    })

    await waitFor(() =>
      expect(result.current.data?.pages).toEqual([fullPage, lastPage]),
    )
    expect(result.current.hasNextPage).toBe(false)
    expect(fetchMock.mock.calls[1][0]).toBe(
      'https://patients.example.test/users?page=2&limit=12',
    )
  })

  it('reuses fresh data when the directory remounts', async () => {
    fetchMock.mockResolvedValue(Response.json([patientFixture]))
    const first = renderHook(usePatientsQuery, { wrapper: Wrapper })
    await waitFor(() => expect(first.result.current.isSuccess).toBe(true))
    first.unmount()

    const second = renderHook(usePatientsQuery, { wrapper: Wrapper })

    expect(second.result.current.data?.pages).toEqual([[patientFixture]])
    expect(second.result.current.isFetching).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})
