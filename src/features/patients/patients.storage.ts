import { z } from 'zod'
import { patientFormSchema, patientSchema } from './patient.schema'

export const patientChangesStorageKey = 'patient-management.local-changes'
export const patientChangesStorageVersion = 2

const savedFormSchema = patientFormSchema.extend({
  avatar: patientFormSchema.shape.avatar.nullable(),
  website: patientFormSchema.shape.website.nullable(),
})

const savedAdditionSchema = savedFormSchema.extend({
  id: patientSchema.shape.id.refine((id) => id.startsWith('local-')),
  createdAt: patientSchema.shape.createdAt,
})

const uniquePatients = (patients: readonly { id: string }[]) =>
  new Set(patients.map(({ id }) => id)).size === patients.length

const additionsSchema = z.array(savedAdditionSchema).refine(uniquePatients)
const editIdSchema = patientSchema.shape.id
const editsSchema = z
  .array(z.object({ id: editIdSchema, fields: savedFormSchema.partial() }))
  .refine(uniquePatients)

const legacyEditsSchema = z.preprocess(
  (value) =>
    value && typeof value === 'object' && !Array.isArray(value)
      ? Object.entries(value).map(([id, fields]) => ({ id, fields }))
      : undefined,
  z
    .array(z.object({ id: editIdSchema, fields: savedFormSchema }))
    .refine(uniquePatients),
)

const savedChangesSchema = z.discriminatedUnion('version', [
  z.object({
    version: z.literal(patientChangesStorageVersion),
    state: z.object({ additions: additionsSchema, edits: editsSchema }),
  }),
  z.object({
    version: z.literal(1),
    // Version 1 has no field history. Keep every saved field as an override.
    state: z.object({ additions: additionsSchema, edits: legacyEditsSchema }),
  }),
])

export type PatientChanges = {
  additions: z.output<typeof additionsSchema>
  edits: z.output<typeof editsSchema>
}

export type PatientStorageIssue = {
  operation: 'read' | 'write' | 'reset'
  cause: unknown
}

export const emptyPatientChanges: PatientChanges = { additions: [], edits: [] }

export const decodePatientChanges = (snapshot: string): PatientChanges => {
  const decoded: unknown = JSON.parse(snapshot)
  return savedChangesSchema.parse(decoded).state
}

export const withPatientChangesLock = async (commit: () => void) => {
  if (!navigator.locks) {
    throw new Error('Browser storage coordination is unavailable.')
  }

  await navigator.locks.request(patientChangesStorageKey, commit)
}
