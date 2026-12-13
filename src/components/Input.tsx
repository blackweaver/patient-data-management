import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { Field } from './Input.styles'

type NativeInputProps = ComponentPropsWithRef<'input'>
type NativeTextareaProps = ComponentPropsWithRef<'textarea'>
type TextareaProps = NativeTextareaProps & { rows: number } & Partial<
    Record<Exclude<keyof NativeInputProps, keyof NativeTextareaProps>, never>
  >

type InputProps = {
  label: string
  hint?: string
  error?: string
} & ((NativeInputProps & { rows?: never }) | TextareaProps)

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

  const fieldAttributes = {
    id: inputId,
    'aria-describedby': descriptionIds || undefined,
    'aria-invalid': error ? true : invalid,
  }

  return (
    <Field>
      <label htmlFor={inputId}>{label}</label>
      {typeof props.rows === 'number' ? (
        <textarea {...props} {...fieldAttributes} />
      ) : (
        <input {...props} {...fieldAttributes} />
      )}
      {hint && (
        <p className="field-message" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field-message field-error" id={errorId}>
          {error}
        </p>
      )}
    </Field>
  )
}
