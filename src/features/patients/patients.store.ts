import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Patient, PatientFormValues } from './patient.schema'

type PatientEdits = Partial<Record<string, PatientFormValues>>

type PatientsState = {
  additions: Patient[]
  edits: PatientEdits
  addPatient: (values: PatientFormValues) => Patient
  editPatient: (id: string, values: PatientFormValues) => void
}

export const mergePatients = (
  remotePatients: readonly Patient[],
  additions: readonly Patient[],
  edits: Readonly<PatientEdits>,
): Patient[] => {
  const patientsById = new Map(
    additions.map((patient) => [patient.id, patient]),
  )

  for (const patient of remotePatients) {
    if (patientsById.has(patient.id)) continue

    const edit = Object.hasOwn(edits, patient.id)
      ? edits[patient.id]
      : undefined
    patientsById.set(patient.id, edit ? { ...patient, ...edit } : patient)
  }

  return Array.from(patientsById.values())
}

export const usePatientsStore = create<PatientsState>()(
  devtools(
    (set) => ({
      additions: [],
      edits: {},
      addPatient: (values) => {
        const patient = {
          ...values,
          id: `local-${crypto.randomUUID()}`,
          createdAt: new Date().toISOString(),
        }

        set(({ additions }) => ({ additions: [patient, ...additions] }))
        return patient
      },
      editPatient: (id, { name, description, avatar, website }) => {
        const edit = { name, description, avatar, website }

        set(({ additions, edits }) => {
          if (additions.some((patient) => patient.id === id)) {
            return {
              additions: additions.map((patient) =>
                patient.id === id ? { ...patient, ...edit } : patient,
              ),
            }
          }

          return { edits: { ...edits, [id]: edit } }
        })
      },
    }),
    { name: 'Patient changes', enabled: import.meta.env.DEV },
  ),
)
