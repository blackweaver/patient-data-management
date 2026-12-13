import { zodResolver } from '@hookform/resolvers/zod'
import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { Field, FieldLabel } from '../../components/Input.styles'
import { patientFormSchema } from './patient.schema'
import type { Patient, PatientFormValues } from './patient.schema'
import { DescriptionInput, Form, FormActions } from './PatientForm.styles'

type PatientFormProps = {
  initialValues?: Pick<Patient, 'id' | keyof PatientFormValues>
  onSave: (values: PatientFormValues) => void
  onCancel: () => void
}

const PatientFormFields = ({
  initialValues,
  onSave,
  onCancel,
}: PatientFormProps) => {
  const descriptionId = useId()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      description: initialValues?.description ?? '',
      avatar: initialValues?.avatar ?? '',
      website: initialValues?.website ?? '',
    },
  })

  return (
    <Form noValidate onSubmit={handleSubmit((values) => onSave(values))}>
      <Input
        label="Name"
        required
        {...register('name')}
        error={errors.name?.message}
      />
      <Field>
        <FieldLabel htmlFor={descriptionId}>Description</FieldLabel>
        <DescriptionInput
          as="textarea"
          id={descriptionId}
          rows={4}
          {...register('description')}
        />
      </Field>
      <Input
        label="Avatar URL"
        type="url"
        {...register('avatar')}
        error={errors.avatar?.message}
      />
      <Input
        label="Website"
        type="url"
        {...register('website')}
        error={errors.website?.message}
      />
      <FormActions>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">Save patient</Button>
      </FormActions>
    </Form>
  )
}

export const PatientForm = (props: PatientFormProps) => (
  <PatientFormFields
    key={
      props.initialValues ? `patient-${props.initialValues.id}` : 'new-patient'
    }
    {...props}
  />
)
