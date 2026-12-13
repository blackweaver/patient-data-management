import { QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../app/queryClient'
import { patientFixture } from './patients.fixtures'
import { usePatientsQuery } from './usePatientsQuery'

afterEach(() => {
  queryClient.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

const queryClient = createQueryClient()

const Wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
)

it('reuses fresh data when the directory remounts', async () => {
  const fetchMock = vi
    .fn<typeof fetch>()
    .mockResolvedValue(Response.json([patientFixture]))
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('VITE_PATIENTS_URL', 'https://patients.example.test/users')

  const first = renderHook(usePatientsQuery, { wrapper: Wrapper })
  await waitFor(() => expect(first.result.current.isSuccess).toBe(true))
  first.unmount()

  const second = renderHook(usePatientsQuery, { wrapper: Wrapper })

  expect(second.result.current.data?.pages).toEqual([[patientFixture]])
  expect(second.result.current.isFetching).toBe(false)
  expect(fetchMock).toHaveBeenCalledTimes(1)
})
