import { z } from 'zod'

const httpUrlSchema = z.url({ protocol: /^https?$/ })

function normalizeOptionalUrl(value: string | null | undefined) {
  const result = httpUrlSchema.safeParse(value?.trim())
  return result.success ? result.data : null
}

// The remote API also uses an empty object for a missing avatar.
const avatarSchema = z
  .union([z.string(), z.strictObject({})])
  .nullish()
  .transform((value) =>
    normalizeOptionalUrl(typeof value === 'string' ? value : null),
  )

/** API fields are normalized; unknown properties never enter the patient model. */
export const patientSchema = z.object({
  id: z.string().trim().min(1),
  name: z.string().trim().min(1),
  createdAt: z.iso.datetime({ offset: true }),
  avatar: avatarSchema,
  description: z
    .string()
    .nullish()
    .transform((value) => value?.trim() ?? ''),
  website: z.string().nullish().transform(normalizeOptionalUrl),
})

export type Patient = z.infer<typeof patientSchema>

const optionalFormUrlSchema = z
  .string()
  .trim()
  .refine((value) => value === '' || httpUrlSchema.safeParse(value).success, {
    error: 'Enter a valid HTTP or HTTPS URL.',
  })
  .transform((value) => value || null)

export const patientFormSchema = z.object({
  name: z.string().trim().min(1, { error: 'Enter a patient name.' }),
  description: z.string().trim(),
  avatar: optionalFormUrlSchema,
  website: optionalFormUrlSchema,
})

export type PatientFormValues = z.output<typeof patientFormSchema>

export const patientsResponseSchema = z
  .array(patientSchema)
  .superRefine((patients, context) => {
    const ids = new Set<string>()

    patients.forEach((patient, index) => {
      if (ids.has(patient.id)) {
        context.addIssue({
          code: 'custom',
          message: 'Patient IDs must be unique within a page.',
          path: [index, 'id'],
        })
      }

      ids.add(patient.id)
    })
  })
