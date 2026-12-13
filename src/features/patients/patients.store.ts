import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Patient } from './patient.schema'

type PatientsState = {
  additions: Patient[]
  edits: Record<string, Patient>
}

// PDM-08 adds local actions and merging; remote pages stay in TanStack Query.
export const usePatientsStore = create<PatientsState>()(
  devtools(() => ({ additions: [], edits: {} }), {
    name: 'Patient changes',
    enabled: import.meta.env.DEV,
  }),
)
