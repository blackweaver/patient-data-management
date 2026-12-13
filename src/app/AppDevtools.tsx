import { TanStackDevtools } from '@tanstack/react-devtools'
import { ReactQueryDevtoolsPanel } from '@tanstack/react-query-devtools'
import { usePatientsStore } from '../features/patients/patients.store'

const PatientsStorePanel = () => {
  const state = usePatientsStore()

  return (
    <section aria-label="Zustand patient changes">
      <h2>Local patient changes</h2>
      <pre>{JSON.stringify(state, null, 2)}</pre>
    </section>
  )
}

const AppDevtools = () => (
  <TanStackDevtools
    plugins={[
      { name: 'TanStack Query', render: <ReactQueryDevtoolsPanel /> },
      { name: 'Zustand', render: <PatientsStorePanel /> },
    ]}
  />
)

export default AppDevtools
