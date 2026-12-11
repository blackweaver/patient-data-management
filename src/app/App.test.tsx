import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import App from './App'

it('shows the patients page as the initial screen', () => {
  render(<App />)

  expect(
    within(screen.getByRole('main')).getByRole('heading', {
      level: 1,
      name: 'Patients Pages',
    }),
  ).toBeInTheDocument()
})
