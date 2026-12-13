import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '../../components/Button'
import { Input } from '../../components/Input'
import { patientFormSchema } from './patient.schema'
import type { Patient, PatientFormValues } from './patient.schema'
import { Form } from './PatientForm.styles'

type PatientFormProps = {
  patientId?: string
  initialValues?: Pick<Patient, 'id' | keyof PatientFormValues>
  autoFocusName?: boolean
  saveDisabled?: boolean
  onDirtyChange?: (isDirty: boolean) => void
  onSave: (
    values: PatientFormValues,
    changes?: Partial<PatientFormValues>,
  ) => void
  onCancel: () => void
}

const PatientFormFields = ({
  initialValues,
  autoFocusName,
  saveDisabled,
  onDirtyChange,
  onSave,
  onCancel,
}: PatientFormProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, dirtyFields },
  } = useForm({
    resolver: zodResolver(patientFormSchema),
    defaultValues: {
      name: initialValues?.name ?? '',
      description: initialValues?.description ?? '',
      avatar: initialValues?.avatar ?? '',
      website: initialValues?.website ?? '',
    },
  })

  useEffect(() => {
    onDirtyChange?.(isDirty)
  }, [isDirty, onDirtyChange])

  const submit = handleSubmit((values) => {
    if (saveDisabled) return

    if (!initialValues) {
      onSave(values)
      return
    }

    onSave(values, {
      ...(dirtyFields.name && { name: values.name }),
      ...(dirtyFields.description && { description: values.description }),
      ...(dirtyFields.avatar && { avatar: values.avatar }),
      ...(dirtyFields.website && { website: values.website }),
    })
  })

  const {
    name: descriptionName,
    ref: descriptionRef,
    onChange: changeDescription,
    onBlur: blurDescription,
  } = register('description')

  return (
    <Form noValidate onSubmit={submit}>
      <Input
        label="Name"
        autoFocus={autoFocusName}
        required
        {...register('name')}
        error={errors.name?.message}
      />
      <Input
        label="Description"
        rows={4}
        name={descriptionName}
        ref={descriptionRef}
        onChange={changeDescription}
        onBlur={blurDescription}
      />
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
      <div className="form-actions">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saveDisabled}>
          Save patient
        </Button>
      </div>
    </Form>
  )
}

export const PatientForm = (props: PatientFormProps) => {
  const patientId = props.patientId ?? props.initialValues?.id

  return (
    <PatientFormFields
      key={patientId === undefined ? 'new-patient' : `patient-${patientId}`}
      {...props}
    />
  )
}
