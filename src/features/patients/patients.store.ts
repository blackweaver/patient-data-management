import { create } from 'zustand'
import type { StateCreator } from 'zustand'
import { devtools, persist } from 'zustand/middleware'
import type { Patient, PatientFormValues } from './patient.schema'
import {
  decodePatientChanges,
  emptyPatientChanges,
  patientChangesStorageKey,
  patientChangesStorageVersion,
  withPatientChangesLock,
} from './patients.storage'
import type { PatientChanges, PatientStorageIssue } from './patients.storage'

type PatientsState = PatientChanges & {
  storageIssue: PatientStorageIssue | null
  addPatient: (values: PatientFormValues) => Promise<Patient>
  editPatient: (id: string, fields: Partial<PatientFormValues>) => Promise<void>
  resetLocalChanges: () => Promise<void>
}

export const mergePatients = (
  remotePatients: readonly Patient[],
  additions: readonly Patient[],
  edits: readonly PatientChanges['edits'][number][],
): Patient[] => {
  const patientsById = new Map(
    additions.map((patient) => [patient.id, patient]),
  )
  const editsById = new Map(edits.map(({ id, fields }) => [id, fields]))

  for (const patient of remotePatients) {
    if (patientsById.has(patient.id)) continue

    const fields = editsById.get(patient.id)
    patientsById.set(patient.id, fields ? { ...patient, ...fields } : patient)
  }

  return Array.from(patientsById.values())
}

const createPersistedPatientsState: StateCreator<
  PatientsState,
  [['zustand/devtools', never]],
  [['zustand/persist', PatientChanges]]
> = (set, get, api) => {
  let lastSnapshot: string | null | undefined

  const readLatest = () => {
    const snapshot = window.localStorage.getItem(patientChangesStorageKey)
    const { additions, edits, storageIssue: issue } = get()

    // Retain session-only changes while their shared baseline is still current.
    if (
      snapshot === lastSnapshot &&
      (issue?.operation === 'write' || issue?.operation === 'reset')
    ) {
      return { changes: { additions, edits }, issue }
    }

    lastSnapshot = snapshot
    try {
      return {
        changes:
          snapshot === null
            ? emptyPatientChanges
            : decodePatientChanges(snapshot),
        issue: null,
      }
    } catch (cause) {
      return {
        changes: emptyPatientChanges,
        issue: { operation: 'read' as const, cause },
      }
    }
  }

  const state = persist<
    PatientsState,
    [['zustand/devtools', never]],
    [],
    PatientChanges
  >(
    (save) => {
      const commit = async (
        apply: (current: PatientChanges) => PatientChanges,
        operation: 'write' | 'reset' = 'write',
      ) => {
        let next: PatientChanges | undefined
        try {
          await withPatientChangesLock(() => {
            next = apply(
              operation === 'reset'
                ? emptyPatientChanges
                : readLatest().changes,
            )
            save({ ...next, storageIssue: null })
          })
        } catch (cause) {
          set({ ...(next ?? apply(get())), storageIssue: { operation, cause } })
        }
      }

      return {
        ...emptyPatientChanges,
        storageIssue: null,
        resetLocalChanges: () => commit(() => emptyPatientChanges, 'reset'),
        addPatient: async (values) => {
          const id =
            crypto.randomUUID?.() ??
            crypto.getRandomValues(new Uint32Array(4)).join('-')
          const patient = {
            ...values,
            id: `local-${id}`,
            createdAt: new Date().toISOString(),
          }
          await commit(({ additions, edits }) => ({
            additions: [patient, ...additions],
            edits,
          }))
          return patient
        },
        editPatient: async (id, fields) => {
          if (Object.keys(fields).length === 0) return

          const wasLocal = get().additions.some((patient) => patient.id === id)
          await commit((current) => {
            const { additions, edits } = current
            if (additions.some((patient) => patient.id === id)) {
              return {
                additions: additions.map((patient) =>
                  patient.id === id ? { ...patient, ...fields } : patient,
                ),
                edits,
              }
            }

            // A reset in another tab can remove the local record before Save.
            if (wasLocal) return { additions, edits }

            const existing = edits.find((edit) => edit.id === id)
            return {
              additions,
              edits: [
                ...edits.filter((edit) => edit.id !== id),
                { id, fields: { ...existing?.fields, ...fields } },
              ],
            }
          })
        },
      }
    },
    {
      name: patientChangesStorageKey,
      version: patientChangesStorageVersion,
      partialize: ({ additions, edits }) => ({ additions, edits }),
      storage: {
        getItem: () => {
          const { changes, issue } = readLatest()
          set({ storageIssue: issue })
          return { version: patientChangesStorageVersion, state: changes }
        },
        setItem: (name, value) => {
          const { additions, edits } = value.state
          if (additions.length === 0 && edits.length === 0) {
            window.localStorage.removeItem(name)
            lastSnapshot = null
          } else {
            const snapshot = JSON.stringify(value)
            window.localStorage.setItem(name, snapshot)
            lastSnapshot = snapshot
          }
        },
        removeItem: () => get().resetLocalChanges(),
      },
      onRehydrateStorage: () => (_, cause) => {
        const operation = get().storageIssue?.operation
        if (cause && operation !== 'write' && operation !== 'reset') {
          set({ storageIssue: { operation: 'read', cause } })
        }
      },
      skipHydration: true,
    },
  )(set, get, api)

  // Only actions holding the shared lock may write to storage.
  api.setState = set
  return state
}

export const createPatientsStore = () => {
  const store = create<PatientsState>()(
    devtools(createPersistedPatientsState, {
      name: 'Patient changes',
      enabled: import.meta.env.DEV,
    }),
  )
  void store.persist.rehydrate()
  return store
}

export const usePatientsStore = createPatientsStore()
