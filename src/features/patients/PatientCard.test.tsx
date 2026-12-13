import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PatientCard } from './PatientCard'
import { patientFixture } from './patients.fixtures'

describe('PatientCard', () => {
  it('reveals and hides patient details with mouse, Enter, and Space', async () => {
    const user = userEvent.setup()
    render(<PatientCard patient={patientFixture} onOpenRecord={vi.fn()} />)

    const toggle = screen.getByRole('button', { name: 'View more' })
    const detailsId = toggle.getAttribute('aria-controls')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(document.getElementById(detailsId ?? '')).not.toBeVisible()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.getByText(`Patient ID: ${patientFixture.id}`)).toBeVisible()
    expect(screen.getByText(patientFixture.description)).toBeVisible()

    await user.click(toggle)

    expect(toggle).toHaveAccessibleName('View less')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(document.getElementById(detailsId ?? '')).toBeVisible()
    expect(screen.getByText('Jan 1, 2026')).toBeVisible()
    expect(screen.getByRole('link')).toHaveAttribute(
      'href',
      patientFixture.website,
    )

    await user.keyboard('{Enter}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()

    await user.keyboard(' ')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveFocus()
  })

  it('provides fallbacks for absent optional fields', async () => {
    const user = userEvent.setup()
    render(
      <PatientCard
        onOpenRecord={vi.fn()}
        patient={{
          ...patientFixture,
          avatar: null,
          description: '',
          website: null,
        }}
      />,
    )

    expect(screen.getByText('No description available.')).toBeVisible()
    expect(screen.getByText('P')).toBeInTheDocument()
    await user.tab()
    expect(screen.getByRole('button', { name: 'View more' })).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(screen.getByText('No website available.')).toBeVisible()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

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
})
