import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { Input } from './Input'

it('clears validation errors while preserving the field descriptions', async () => {
  const user = userEvent.setup()
  const { rerender } = render(
    <>
      <p id="name-context">Patient details.</p>
      <Input
        id="patient-name"
        label="Name"
        hint="Use the full name."
        error="Name is required."
        aria-describedby="name-context"
      />
    </>,
  )

  const input = screen.getByRole('textbox', { name: 'Name' })
  await user.click(screen.getByText('Name', { selector: 'label' }))
  expect(input).toHaveFocus()
  expect(input).toHaveAttribute('aria-invalid', 'true')
  expect(input).toHaveAccessibleDescription(
    'Patient details. Use the full name. Name is required.',
  )

  rerender(
    <>
      <p id="name-context">Patient details.</p>
      <Input
        id="patient-name"
        label="Name"
        hint="Use the full name."
        aria-describedby="name-context"
      />
    </>,
  )
  expect(input).not.toHaveAttribute('aria-invalid')
  expect(input).toHaveAccessibleDescription(
    'Patient details. Use the full name.',
  )
  expect(screen.queryByText('Name is required.')).not.toBeInTheDocument()
})
