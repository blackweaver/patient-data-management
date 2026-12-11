import { z } from 'zod'
import { patientsResponseSchema } from './patient.schema'
import type { Patient } from './patient.schema'

export const PATIENTS_PAGE_SIZE = 12

const paginationSchema = z.object({
  page: z.int().positive().default(1),
  limit: z.int().positive().default(PATIENTS_PAGE_SIZE),
})

export type GetPatientsOptions = {
  page?: number
  limit?: number
  signal?: AbortSignal
}

export class PatientsHttpError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Unable to load patients (HTTP ${status}).`)
    this.name = 'PatientsHttpError'
    this.status = status
  }
}

export class PatientsDataError extends Error {
  constructor(cause: unknown) {
    super('The patients response is invalid.', { cause })
    this.name = 'PatientsDataError'
  }
}

/**
 * Fetch one server page, preserving the API order. Pages start at 1.
 * A page shorter than the requested limit marks the end, including an empty page.
 * Retries and caching belong to the query layer.
 */
export const getPatients = async (
  options: GetPatientsOptions = {},
): Promise<Patient[]> => {
  const { page, limit } = paginationSchema.parse(options)
  const patientsUrl = import.meta.env.VITE_PATIENTS_URL

  if (!patientsUrl) {
    throw new Error(
      'Missing VITE_PATIENTS_URL. Define it in the root .env file.',
    )
  }

  const url = new URL(patientsUrl)
  url.searchParams.set('page', String(page))
  url.searchParams.set('limit', String(limit))

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: options.signal,
  })

  if (!response.ok) {
    throw new PatientsHttpError(response.status)
  }

  let data: unknown

  try {
    data = await response.json()
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new PatientsDataError(error)
    }

    throw error
  }

  const result = patientsResponseSchema.safeParse(data)

  if (!result.success) {
    throw new PatientsDataError(result.error)
  }

  return result.data
}
