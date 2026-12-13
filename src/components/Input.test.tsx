import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { Input } from './Input'

it('associates each field with its label and hint', async () => {
  const user = userEvent.setup()
  render(
    <>
      <Input label="Name" hint="Use the full name." />
      <Input label="Website" hint="Use a public URL." />
    </>,
  )

  const name = screen.getByRole('textbox', { name: 'Name' })
  const website = screen.getByRole('textbox', { name: 'Website' })
  expect(name).toHaveAccessibleDescription('Use the full name.')
  expect(website).toHaveAccessibleDescription('Use a public URL.')

  await user.click(screen.getByText('Name'))
  expect(name).toHaveFocus()
})

it('clears validation errors while preserving the field descriptions', () => {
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
