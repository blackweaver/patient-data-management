import { render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

it('shows the patients page as the initial screen', () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => new Promise(() => {})),
  )
  vi.stubEnv('VITE_PATIENTS_URL', 'https://patients.example.test/users')
  render(<App />)

  expect(
    within(screen.getByRole('main')).getByRole('heading', {
      level: 1,
      name: 'Patients',
    }),
  ).toBeInTheDocument()
})
