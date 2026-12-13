import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { PatientCard } from './PatientCard'
import { patientFixture } from './patients.fixtures'

it('falls back when a photo cannot load and accepts an updated photo', () => {
  const { rerender } = render(
    <PatientCard patient={patientFixture} onOpenRecord={vi.fn()} />,
  )
  fireEvent.error(screen.getByAltText(''))
  expect(screen.queryByAltText('')).not.toBeInTheDocument()
  expect(screen.getByText('P')).toBeInTheDocument()

  rerender(
    <PatientCard
      onOpenRecord={vi.fn()}
      patient={{ ...patientFixture, avatar: 'https://example.com/new.png' }}
    />,
  )
  expect(screen.getByAltText('')).toHaveAttribute(
    'src',
    'https://example.com/new.png',
  )
})
