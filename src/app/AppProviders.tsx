import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useState } from 'react'
import type { ReactNode } from 'react'
import { createQueryClient } from './queryClient'

const AppDevtools =
  import.meta.env.DEV && import.meta.env.MODE !== 'test'
    ? lazy(() => import('./AppDevtools'))
    : null

export const AppProviders = ({ children }: { children: ReactNode }) => {
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {AppDevtools && (
        <Suspense fallback={null}>
          <AppDevtools />
        </Suspense>
      )}
    </QueryClientProvider>
  )
}
