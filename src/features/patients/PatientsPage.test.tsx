import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PatientsPage } from './PatientsPage'
import { patientFixture } from './patients.fixtures'

const fetchMock = vi.fn<typeof fetch>()
let queryClient: QueryClient

beforeEach(() => {
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('VITE_PATIENTS_URL', 'https://patients.example.test/users')
})

afterEach(() => {
  queryClient.clear()
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

const renderPage = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <PatientsPage />
    </QueryClientProvider>,
  )

describe('PatientsPage query integration', () => {
  it('shows loading before displaying the first page in server order', async () => {
    let resolveResponse: ((response: Response) => void) | undefined
    fetchMock.mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveResponse = resolve
      }),
    )
    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent('Loading patients')
    expect(
      screen.queryByRole('list', { name: 'Patients' }),
    ).not.toBeInTheDocument()

    resolveResponse?.(
      Response.json([
        { ...patientFixture, id: 'remote-002', name: 'Patient 002' },
        { ...patientFixture, description: '' },
      ]),
    )

    const list = await screen.findByRole('list', { name: 'Patients' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Patient 002')
    expect(items[1]).toHaveTextContent('Patient 001')
    expect(items[1]).toHaveTextContent('No description available.')
    expect(screen.getByText('2 patients loaded')).toBeInTheDocument()
    expect(screen.queryByText('Loading patients…')).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      'https://patients.example.test/users?page=1&limit=12',
      expect.objectContaining({
        method: 'GET',
        signal: expect.any(AbortSignal),
      }),
    )
  })

  it('shows an empty directory when the first page has no patients', async () => {
    fetchMock.mockResolvedValue(Response.json([]))
    renderPage()

    expect(
      await screen.findByRole('heading', { name: 'No patients yet' }),
    ).toBeInTheDocument()
    expect(screen.getByText('0 patients loaded')).toBeInTheDocument()
    expect(
      screen.queryByRole('list', { name: 'Patients' }),
    ).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('expands only the chosen patient and preserves that selection when records reorder', async () => {
    const user = userEvent.setup()
    const secondPatient = {
      ...patientFixture,
      id: 'remote-002',
      name: 'Patient 002',
    }
    fetchMock.mockResolvedValueOnce(
      Response.json([patientFixture, secondPatient]),
    )
    renderPage()

    const firstCard = await screen.findByRole('article', {
      name: patientFixture.name,
    })
    const secondCard = screen.getByRole('article', { name: secondPatient.name })
    const firstToggle = within(firstCard).getByRole('button', {
      name: 'View more',
    })
    const secondToggle = within(secondCard).getByRole('button', {
      name: 'View more',
    })
    expect(firstToggle.getAttribute('aria-controls')).not.toBe(
      secondToggle.getAttribute('aria-controls'),
    )

    await user.click(firstToggle)
    expect(firstToggle).toHaveAttribute('aria-expanded', 'true')
    expect(secondToggle).toHaveAttribute('aria-expanded', 'false')
    expect(within(secondCard).queryByRole('link')).not.toBeInTheDocument()

    fetchMock.mockResolvedValueOnce(
      Response.json([secondPatient, patientFixture]),
    )
    await queryClient.refetchQueries()

    await waitFor(() => {
      const cards = screen.getAllByRole('article')
      expect(cards[0]).toHaveAccessibleName(secondPatient.name)
      expect(cards[1]).toHaveAccessibleName(patientFixture.name)
    })
    expect(
      within(firstCard).getByRole('button', { name: 'View less' }),
    ).toHaveAttribute('aria-expanded', 'true')
    expect(secondToggle).toHaveAttribute('aria-expanded', 'false')
  })

  it.each([
    ['HTTP failure', () => new Response(null, { status: 503 })],
    ['invalid data', () => Response.json([{ ...patientFixture, name: '' }])],
  ])(
    'recovers from %s through the retry button',
    async (_name, failedResponse) => {
      const user = userEvent.setup()
      fetchMock.mockResolvedValueOnce(failedResponse())
      renderPage()

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Unable to load patients',
      )
      expect(screen.queryByText('No patients yet')).not.toBeInTheDocument()

      fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
      await user.click(screen.getByRole('button', { name: 'Try again' }))

      expect(
        await screen.findByRole('heading', { name: patientFixture.name }),
      ).toBeInTheDocument()
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(fetchMock).toHaveBeenCalledTimes(2)
    },
  )

  it('keeps cached patients visible when a refresh fails', async () => {
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()
    await screen.findByRole('heading', { name: patientFixture.name })

    fetchMock.mockRejectedValueOnce(new TypeError('Network unavailable'))
    await queryClient.refetchQueries()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load patients',
    )
    expect(
      screen.getByRole('heading', { name: patientFixture.name }),
    ).toBeInTheDocument()
  })

  it('cancels the request when the directory unmounts', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const page = renderPage()
    const signal = fetchMock.mock.calls[0][1]?.signal

    page.unmount()

    await waitFor(() => expect(signal?.aborted).toBe(true))
  })
})
