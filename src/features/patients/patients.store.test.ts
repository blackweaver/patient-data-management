import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { PatientFormValues } from './patient.schema'
import { patientFixture } from './patients.fixtures'
import {
  patientChangesStorageKey,
  patientChangesStorageVersion,
} from './patients.storage'
import { createPatientsStore, mergePatients } from './patients.store'

const patientValues: PatientFormValues = {
  name: 'Local patient',
  description: 'Fictional local record.',
  avatar: null,
  website: null,
}

let store: ReturnType<typeof createPatientsStore>

beforeEach(() => {
  localStorage.clear()
  let pending = Promise.resolve()
  vi.stubGlobal('navigator', {
    locks: {
      request: (_name: string, commit: () => void) => {
        const completed = pending.then(commit)
        pending = completed.catch(() => {})
        return completed
      },
    },
  })
  store = createPatientsStore()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('patient changes', () => {
  it('prepends new patients with distinct local IDs and edits them in place', async () => {
    const { addPatient, editPatient } = store.getState()
    const first = await addPatient(patientValues)
    const second = await addPatient(patientValues)

    expect(first.id).toMatch(/^local-/)
    expect(second.id).toMatch(/^local-/)
    expect(second.id).not.toBe(first.id)

    await editPatient(first.id, { name: 'Updated local patient' })

    const { additions, edits } = store.getState()
    expect(mergePatients([patientFixture], additions, edits)).toEqual([
      second,
      { ...first, name: 'Updated local patient' },
      patientFixture,
    ])
    expect(edits).toEqual([])
  })

  it('keeps the first remote occurrence in server order when pages overlap', async () => {
    const originalPatient = Object.freeze({ ...patientFixture })
    const firstPage = [originalPatient]
    const nextPatient = { ...patientFixture, id: 'remote-000' }
    const nextPage = [
      { ...patientFixture, createdAt: '2026-02-01T12:00:00.000Z' },
      nextPatient,
    ]
    const { editPatient } = store.getState()
    const edit = { ...patientValues, name: 'Edited remote patient' }
    await editPatient(patientFixture.id, edit)

    const { additions, edits } = store.getState()
    expect(
      mergePatients([...firstPage, ...nextPage], additions, edits),
    ).toEqual([{ ...patientFixture, ...edit }, nextPatient])
  })
})

describe('patient changes persistence', () => {
  it('restores additions and a rename while showing a refreshed remote website', async () => {
    const { addPatient, editPatient } = store.getState()
    const addition = await addPatient(patientValues)
    const fields = { name: 'Edited remote patient' }
    await editPatient(patientFixture.id, fields)

    const savedChanges = localStorage.getItem(patientChangesStorageKey) ?? ''
    expect(JSON.parse(savedChanges)).toEqual({
      version: patientChangesStorageVersion,
      state: {
        additions: [addition],
        edits: [{ id: patientFixture.id, fields }],
      },
    })

    const { additions, edits } = createPatientsStore().getState()
    const refreshed = {
      ...patientFixture,
      name: 'Refreshed remote patient',
      website: 'https://example.test/refreshed',
    }
    expect(mergePatients([refreshed], additions, edits)).toEqual([
      addition,
      { ...refreshed, ...fields },
    ])
  })

  it('combines successive edits and restores an explicit URL clear for an accepted ID', async () => {
    const patient = { ...patientFixture, id: '__proto__' }
    const { editPatient } = store.getState()
    await editPatient(patient.id, { name: 'Renamed patient' })
    await editPatient(patient.id, { website: null })

    const { additions, edits, storageIssue } = createPatientsStore().getState()
    expect(mergePatients([patient], additions, edits)).toEqual([
      { ...patient, name: 'Renamed patient', website: null },
    ])
    expect(storageIssue).toBeNull()
  })

  it('restores all legacy fields and preserves them through a new versioned save', async () => {
    const patient = { ...patientFixture, id: '__proto__' }
    const fields = { ...patientValues, name: 'Legacy edit' }
    const addition = await store.getState().addPatient(patientValues)
    localStorage.setItem(
      patientChangesStorageKey,
      JSON.stringify({
        version: 1,
        state: { additions: [addition], edits: { [patient.id]: fields } },
      }),
    )

    const restored = createPatientsStore()
    expect(
      mergePatients(
        [patient],
        restored.getState().additions,
        restored.getState().edits,
      ),
    ).toEqual([addition, { ...patient, ...fields }])

    await restored
      .getState()
      .editPatient(patient.id, { description: 'New description' })
    const { additions, edits } = createPatientsStore().getState()
    expect(mergePatients([patient], additions, edits)).toEqual([
      addition,
      { ...patient, ...fields, description: 'New description' },
    ])
  })

  it('keeps independent tab saves and applies a stale tab save after reset', async () => {
    const firstTab = store.getState()
    const secondStore = createPatientsStore()
    const secondTab = secondStore.getState()
    const [first, second] = await Promise.all([
      firstTab.addPatient({ ...patientValues, name: 'First tab patient' }),
      secondTab.addPatient({ ...patientValues, name: 'Second tab patient' }),
    ])

    expect(createPatientsStore().getState().additions).toEqual([second, first])

    await firstTab.resetLocalChanges()
    expect(localStorage.getItem(patientChangesStorageKey)).toBeNull()
    expect(secondStore.getState().additions).toEqual([second, first])

    await secondTab.editPatient(second.id, { name: 'Stale local edit' })
    const afterReset = await secondTab.addPatient({
      ...patientValues,
      name: 'After reset',
    })
    const latestState = createPatientsStore().getState()
    expect(latestState.additions).toEqual([afterReset])
    expect(latestState.edits).toEqual([])
  })

  it('keeps changes in memory if cross-tab coordination is unavailable', async () => {
    vi.stubGlobal('navigator', {})
    const addition = await store.getState().addPatient(patientValues)
    expect(store.getState().additions).toEqual([addition])
    expect(store.getState().storageIssue?.operation).toBe('write')
    expect(localStorage.getItem(patientChangesStorageKey)).toBeNull()
  })

  it('retains session-only changes on retry when the shared snapshot is unchanged', async () => {
    const { addPatient } = store.getState()
    const write = vi
      .spyOn(Storage.prototype, 'setItem')
      .mockImplementationOnce(() => {
        throw new DOMException('Storage blocked', 'QuotaExceededError')
      })
    try {
      const first = await addPatient(patientValues)
      expect(store.getState().storageIssue?.operation).toBe('write')
      const second = await addPatient({
        ...patientValues,
        name: 'Second patient',
      })

      expect(createPatientsStore().getState().additions).toEqual([
        second,
        first,
      ])
      expect(store.getState().storageIssue).toBeNull()
    } finally {
      write.mockRestore()
    }
  })

  it('reports when reset could not clear storage and succeeds on retry', async () => {
    const { addPatient, resetLocalChanges } = store.getState()
    await addPatient(patientValues)
    const removeItem = vi
      .spyOn(Storage.prototype, 'removeItem')
      .mockImplementationOnce(() => {
        throw new DOMException('Storage blocked', 'SecurityError')
      })

    try {
      await resetLocalChanges()
      expect(store.getState().additions).toEqual([])
      expect(store.getState().storageIssue?.operation).toBe('reset')
      expect(localStorage.getItem(patientChangesStorageKey)).not.toBeNull()

      await resetLocalChanges()
      expect(localStorage.getItem(patientChangesStorageKey)).toBeNull()
      expect(store.getState().storageIssue).toBeNull()
    } finally {
      removeItem.mockRestore()
    }
  })

  it.each([
    ['malformed JSON', '{'],
    [
      'an incompatible version',
      JSON.stringify({ version: 0, state: { additions: [], edits: {} } }),
    ],
    [
      'an invalid edit',
      JSON.stringify({
        version: patientChangesStorageVersion,
        state: {
          additions: [],
          edits: [{ id: patientFixture.id, fields: { name: '' } }],
        },
      }),
    ],
  ])(
    'reports %s and allows new changes to be saved',
    async (_scenario, storedValue) => {
      localStorage.setItem(patientChangesStorageKey, storedValue)
      await store.persist.rehydrate()

      const { additions, edits, storageIssue, addPatient } = store.getState()
      expect(storageIssue?.operation).toBe('read')
      expect(mergePatients([patientFixture], additions, edits)).toEqual([
        patientFixture,
      ])

      await addPatient(patientValues)
      expect(store.getState().storageIssue).toBeNull()
      expect(localStorage.getItem(patientChangesStorageKey)).not.toBe(
        storedValue,
      )
    },
  )
})
