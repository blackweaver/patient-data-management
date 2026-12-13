import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { Field, FieldLabel, FieldMessage, StyledInput } from './Input.styles'

type InputProps = ComponentPropsWithRef<'input'> & {
  label: string
  hint?: string
  error?: string
}

export const Input = ({
  label,
  hint,
  error,
  id,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: InputProps) => {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = hint ? `${inputId}-hint` : undefined
  const errorId = error ? `${inputId}-error` : undefined
  const descriptionIds = [describedBy, hintId, errorId]
    .filter(Boolean)
    .join(' ')

  return (
    <Field>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <StyledInput
        {...props}
        id={inputId}
        aria-describedby={descriptionIds || undefined}
        aria-invalid={error ? true : invalid}
      />
      {hint && <FieldMessage id={hintId}>{hint}</FieldMessage>}
      {error && (
        <FieldMessage id={errorId} $error>
          {error}
        </FieldMessage>
      )}
    </Field>
  )
}
