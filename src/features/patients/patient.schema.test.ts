import { describe, expect, it } from 'vitest'
import { patientSchema, patientsResponseSchema } from './patient.schema'
import { patientFixture } from './patients.fixtures'

describe('patientSchema', () => {
  it('normalizes whitespace and keeps only patient fields', () => {
    expect(
      patientSchema.parse({
        ...patientFixture,
        id: ` ${patientFixture.id} `,
        name: ` ${patientFixture.name} `,
        avatar: ` ${patientFixture.avatar} `,
        description: ` ${patientFixture.description} `,
        website: ` ${patientFixture.website} `,
        password: 'unused-test-value',
        password_confirmation: 'unused-test-value',
      }),
    ).toEqual(patientFixture)
  })

  it.each([undefined, null, '', '   '])(
    'normalizes absent or blank optional fields (%s)',
    (value) => {
      expect(
        patientSchema.parse({
          ...patientFixture,
          avatar: value,
          description: value,
          website: value,
        }),
      ).toEqual({
        ...patientFixture,
        avatar: null,
        description: '',
        website: null,
      })
    },
  )

  it('accepts an empty object as an absent remote avatar', () => {
    expect(
      patientSchema.parse({ ...patientFixture, avatar: {} }).avatar,
    ).toBeNull()
  })

  it.each([
    'invalid-url',
    'www.example.com',
    'javascript:alert(1)',
    'data:image/png;base64,example',
    'ftp://example.com/file',
  ])('normalizes unsupported optional URLs to null (%s)', (value) => {
    const patient = patientSchema.parse({
      ...patientFixture,
      avatar: value,
      website: value,
    })

    expect(patient.avatar).toBeNull()
    expect(patient.website).toBeNull()
  })

  it('preserves valid HTTP URLs and timestamps with offsets', () => {
    const patient = {
      ...patientFixture,
      avatar: 'http://example.com/avatar.png',
      website: 'http://example.com',
      createdAt: '2026-01-01T09:00:00-03:00',
    }

    expect(patientSchema.parse(patient)).toEqual(patient)
  })

  it.each([
    { id: undefined },
    { id: 1 },
    { id: '   ' },
    { name: undefined },
    { name: '   ' },
    { createdAt: undefined },
    { createdAt: 'not-a-date' },
    { createdAt: '2026-02-30T12:00:00.000Z' },
    { avatar: { url: 'https://example.com/avatar.png' } },
    { avatar: 123 },
    { description: [] },
    { website: {} },
  ])('rejects malformed patient fields (%j)', (fields) => {
    expect(
      patientSchema.safeParse({ ...patientFixture, ...fields }).success,
    ).toBe(false)
  })
})

describe('patientsResponseSchema', () => {
  it('accepts empty pages', () => {
    expect(patientsResponseSchema.parse([])).toEqual([])
  })

  it('rejects duplicate IDs after normalization', () => {
    expect(
      patientsResponseSchema.safeParse([
        patientFixture,
        { ...patientFixture, id: ` ${patientFixture.id} ` },
      ]).success,
    ).toBe(false)
  })
})
