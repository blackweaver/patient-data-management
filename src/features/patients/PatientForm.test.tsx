import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { PatientForm } from './PatientForm'
import { patientFixture } from './patients.fixtures'

it('submits normalized values from an empty form', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<PatientForm onSave={onSave} onCancel={vi.fn()} />)

  await user.type(
    screen.getByRole('textbox', { name: 'Name' }),
    '  Patient 002  ',
  )
  await user.type(
    screen.getByRole('textbox', { name: 'Description' }),
    '  First line\nSecond line  ',
  )
  await user.type(
    screen.getByRole('textbox', { name: 'Avatar URL' }),
    'https://example.com/avatar-002.png',
  )
  await user.type(
    screen.getByRole('textbox', { name: 'Website' }),
    'http://example.com/patients/002',
  )
  await user.click(screen.getByRole('button', { name: 'Save patient' }))

  expect(onSave).toHaveBeenCalledExactlyOnceWith({
    name: 'Patient 002',
    description: 'First line\nSecond line',
    avatar: 'https://example.com/avatar-002.png',
    website: 'http://example.com/patients/002',
  })
})

it('blocks invalid values with accessible field errors and accepts blank optional fields', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  render(<PatientForm onSave={onSave} onCancel={vi.fn()} />)
  const name = screen.getByRole('textbox', { name: 'Name' })
  const avatar = screen.getByRole('textbox', { name: 'Avatar URL' })
  const website = screen.getByRole('textbox', { name: 'Website' })
  const save = screen.getByRole('button', { name: 'Save patient' })

  await user.type(name, '   ')
  await user.type(avatar, 'ftp://example.com/avatar.png')
  await user.type(website, 'example.com')
  await user.click(save)

  expect(onSave).not.toHaveBeenCalled()
  expect(name).toHaveFocus()
  expect(name).toHaveAccessibleDescription('Enter a patient name.')
  expect(avatar).toHaveAccessibleDescription('Enter a valid HTTP or HTTPS URL.')
  expect(website).toHaveAccessibleDescription(
    'Enter a valid HTTP or HTTPS URL.',
  )
  for (const field of [name, avatar, website]) {
    expect(field).toHaveAttribute('aria-invalid', 'true')
  }

  await user.type(name, 'Patient 002')
  await user.clear(avatar)
  await user.clear(website)
  await user.click(save)

  expect(onSave).toHaveBeenCalledExactlyOnceWith({
    name: 'Patient 002',
    description: '',
    avatar: null,
    website: null,
  })
})

it('keeps the draft for the same patient and clears values and errors when switching patients', async () => {
  const user = userEvent.setup()
  const callbacks = { onSave: vi.fn(), onCancel: vi.fn() }
  const { rerender } = render(
    <PatientForm {...callbacks} initialValues={patientFixture} />,
  )
  const name = screen.getByRole('textbox', { name: 'Name' })

  expect(name).toHaveValue(patientFixture.name)
  expect(screen.getByRole('textbox', { name: 'Description' })).toHaveValue(
    patientFixture.description,
  )
  expect(screen.getByRole('textbox', { name: 'Avatar URL' })).toHaveValue(
    patientFixture.avatar,
  )
  expect(screen.getByRole('textbox', { name: 'Website' })).toHaveValue(
    patientFixture.website,
  )

  await user.clear(name)
  await user.click(screen.getByRole('button', { name: 'Save patient' }))
  expect(name).toHaveAccessibleDescription('Enter a patient name.')

  rerender(<PatientForm {...callbacks} initialValues={{ ...patientFixture }} />)
  expect(name).toHaveValue('')
  expect(name).toHaveAccessibleDescription('Enter a patient name.')

  rerender(
    <PatientForm
      {...callbacks}
      initialValues={{ ...patientFixture, id: 'remote-002', avatar: null }}
    />,
  )
  const nextName = screen.getByRole('textbox', { name: 'Name' })
  expect(nextName).toHaveValue(patientFixture.name)
  expect(nextName).not.toHaveAttribute('aria-invalid')
  expect(nextName).not.toHaveAccessibleDescription()
  expect(screen.getByRole('textbox', { name: 'Avatar URL' })).toHaveValue('')
})

it('calls cancel without submitting a valid draft', async () => {
  const user = userEvent.setup()
  const onSave = vi.fn()
  const onCancel = vi.fn()
  render(
    <PatientForm
      initialValues={patientFixture}
      onSave={onSave}
      onCancel={onCancel}
    />,
  )
  await user.type(screen.getByRole('textbox', { name: 'Name' }), ' edited')
  await user.click(screen.getByRole('button', { name: 'Cancel' }))

  expect(onCancel).toHaveBeenCalledTimes(1)
  expect(onSave).not.toHaveBeenCalled()
})
