import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ZodError } from 'zod'
import {
  getPatients,
  PatientsDataError,
  PatientsHttpError,
} from './patients.api'
import { patientFixture } from './patients.fixtures'

const fetchMock = vi.fn<typeof fetch>()

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('VITE_PATIENTS_URL', 'https://patients.example.test/users')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('getPatients', () => {
  it.each([undefined, ''])(
    'reports missing configuration before making a request (%s)',
    async (value) => {
      vi.stubEnv('VITE_PATIENTS_URL', value)

      await expect(getPatients()).rejects.toThrow('Missing VITE_PATIENTS_URL')
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )

  it('requests the first server page with GET and transforms its records', async () => {
    fetchMock.mockResolvedValue(
      Response.json([
        {
          ...patientFixture,
          name: ` ${patientFixture.name} `,
          avatar: {},
          website: '',
          description: null,
          unrelated: 'ignored',
        },
      ]),
    )

    await expect(getPatients()).resolves.toEqual([
      { ...patientFixture, avatar: null, website: null, description: '' },
    ])
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'https://patients.example.test/users?page=1&limit=12',
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: undefined,
      },
    )
  })

  it('forwards pagination and cancellation while preserving server order', async () => {
    const signal = new AbortController().signal
    const patients = [{ ...patientFixture, id: 'remote-002' }, patientFixture]
    fetchMock.mockResolvedValue(Response.json(patients))

    await expect(getPatients({ page: 2, limit: 5, signal })).resolves.toEqual(
      patients,
    )
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'https://patients.example.test/users?page=2&limit=5',
      {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal,
      },
    )
  })

  it('returns an empty page without treating it as a failure', async () => {
    fetchMock.mockResolvedValue(Response.json([]))

    await expect(getPatients({ page: 9 })).resolves.toEqual([])
  })

  it.each([400, 404, 500, 503])(
    'reports HTTP %s before trying to parse the body, without retrying',
    async (status) => {
      fetchMock.mockResolvedValue(new Response('not JSON', { status }))

      await expect(getPatients()).rejects.toMatchObject({
        name: 'PatientsHttpError',
        status,
      })
      expect(fetchMock).toHaveBeenCalledTimes(1)
    },
  )

  it('exposes HTTP errors as Error instances', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 500 }))

    await expect(getPatients()).rejects.toBeInstanceOf(PatientsHttpError)
  })

  it('reports invalid JSON with its original cause', async () => {
    fetchMock.mockResolvedValue(new Response('not JSON'))

    await expect(getPatients()).rejects.toMatchObject({
      name: 'PatientsDataError',
      cause: expect.any(SyntaxError),
    })
  })

  it.each([
    null,
    { patients: [patientFixture] },
    [patientFixture, { ...patientFixture, name: '' }],
    [patientFixture, patientFixture],
  ])(
    'rejects an invalid payload instead of returning partial data (%j)',
    async (data) => {
      fetchMock.mockResolvedValue(Response.json(data))

      await expect(getPatients()).rejects.toBeInstanceOf(PatientsDataError)
    },
  )

  it.each([
    new TypeError('Network unavailable'),
    new DOMException('Request cancelled', 'AbortError'),
  ])(
    'propagates network and cancellation errors unchanged (%s)',
    async (error) => {
      fetchMock.mockRejectedValue(error)

      await expect(getPatients()).rejects.toBe(error)
      expect(fetchMock).toHaveBeenCalledTimes(1)
    },
  )

  it('preserves cancellation while reading the response body', async () => {
    const error = new DOMException('Request cancelled', 'AbortError')
    const response = new Response()
    vi.spyOn(response, 'json').mockRejectedValue(error)
    fetchMock.mockResolvedValue(response)

    await expect(getPatients()).rejects.toBe(error)
  })

  it.each([
    { page: 0 },
    { page: -1 },
    { page: 1.5 },
    { page: NaN },
    { limit: 0 },
    { limit: -1 },
    { limit: 1.5 },
    { limit: Infinity },
  ])(
    'rejects invalid pagination before making a request (%j)',
    async (options) => {
      await expect(getPatients(options)).rejects.toBeInstanceOf(ZodError)
      expect(fetchMock).not.toHaveBeenCalled()
    },
  )
})
