import { beforeEach, describe, expect, it } from 'vitest'
import type { PatientFormValues } from './patient.schema'
import { patientFixture } from './patients.fixtures'
import { mergePatients, usePatientsStore } from './patients.store'

const patientValues: PatientFormValues = {
  name: 'Local patient',
  description: 'Fictional local record.',
  avatar: null,
  website: null,
}

beforeEach(() => {
  usePatientsStore.setState(usePatientsStore.getInitialState(), true)
})

describe('patient changes', () => {
  it('prepends new patients with distinct local IDs and edits them in place', () => {
    const { addPatient, editPatient } = usePatientsStore.getState()
    const first = addPatient(patientValues)
    const second = addPatient(patientValues)

    expect(first.id).toMatch(/^local-/)
    expect(second.id).toMatch(/^local-/)
    expect(second.id).not.toBe(first.id)

    editPatient(first.id, { ...patientValues, name: 'Updated local patient' })

    const { additions, edits } = usePatientsStore.getState()
    expect(mergePatients([patientFixture], additions, edits)).toEqual([
      second,
      { ...first, name: 'Updated local patient' },
      patientFixture,
    ])
    expect(edits).toEqual({})
  })

  it('keeps the first remote occurrence in server order when pages overlap', () => {
    const originalPatient = Object.freeze({ ...patientFixture })
    const firstPage = [originalPatient]
    const nextPatient = { ...patientFixture, id: 'remote-000' }
    const nextPage = [
      { ...patientFixture, createdAt: '2026-02-01T12:00:00.000Z' },
      nextPatient,
    ]
    const { editPatient } = usePatientsStore.getState()
    const edit = { ...patientValues, name: 'Edited remote patient' }
    editPatient(patientFixture.id, edit)

    const { additions, edits } = usePatientsStore.getState()
    expect(
      mergePatients([...firstPage, ...nextPage], additions, edits),
    ).toEqual([{ ...patientFixture, ...edit }, nextPatient])
  })
})
