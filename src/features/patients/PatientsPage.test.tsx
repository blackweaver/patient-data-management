import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PatientsPage } from './PatientsPage'
import { patientFixture } from './patients.fixtures'
import { usePatientsStore } from './patients.store'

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
  usePatientsStore.setState(usePatientsStore.getInitialState(), true)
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

  it('shows local additions first and keeps edits visible after a remote refresh', async () => {
    const localValues = {
      name: 'Local patient',
      description: '',
      avatar: null,
      website: null,
    }
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()
    await screen.findByRole('article', { name: patientFixture.name })

    const { addPatient, editPatient } = usePatientsStore.getState()
    act(() => {
      addPatient(localValues)
      editPatient(patientFixture.id, {
        ...localValues,
        name: 'Locally edited patient',
      })
    })
    const list = screen.getByRole('list', { name: 'Patients' })
    expect(within(list).getAllByRole('article')[1]).toHaveAccessibleName(
      'Locally edited patient',
    )

    fetchMock.mockResolvedValueOnce(
      Response.json([
        { ...patientFixture, name: 'Refreshed remote patient' },
        { ...patientFixture, id: 'remote-002', name: 'Another remote patient' },
      ]),
    )
    await act(async () => {
      await queryClient.refetchQueries()
    })
    await within(list).findByRole('article', { name: 'Another remote patient' })

    const cards = within(list).getAllByRole('article')
    expect(cards).toHaveLength(3)
    expect(cards[0]).toHaveAccessibleName('Local patient')
    expect(cards[1]).toHaveAccessibleName('Locally edited patient')
    expect(screen.getByText('3 patients loaded')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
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

  it('opens the chosen record with keyboard access and returns focus after closing', async () => {
    const user = userEvent.setup()
    const secondPatient = {
      ...patientFixture,
      id: 'remote-002',
      name: 'Patient 002',
      description: '',
      website: null,
    }
    fetchMock.mockResolvedValueOnce(
      Response.json([patientFixture, secondPatient]),
    )
    renderPage()

    const firstCard = await screen.findByRole('article', {
      name: patientFixture.name,
    })
    const secondCard = screen.getByRole('article', { name: secondPatient.name })
    await user.click(
      within(firstCard).getByRole('button', { name: 'View more' }),
    )
    await user.tab()
    const firstTrigger = within(firstCard).getByRole('button', {
      name: 'Open record',
    })
    expect(firstTrigger).toHaveFocus()
    await user.keyboard('{Enter}')

    const dialog = await screen.findByRole('dialog', {
      name: patientFixture.name,
    })
    expect(dialog).toHaveAccessibleDescription('Patient record details.')
    expect(
      within(dialog).getByText(`Patient ID: ${patientFixture.id}`),
    ).toBeVisible()
    expect(within(dialog).getByText(patientFixture.description)).toBeVisible()
    expect(within(dialog).getByText('Jan 1, 2026')).toBeVisible()
    expect(within(dialog).getByRole('link')).toHaveAttribute(
      'href',
      patientFixture.website,
    )

    const closeButton = within(dialog).getByRole('button', { name: 'Close' })
    await waitFor(() => expect(closeButton).toHaveFocus())
    await user.tab({ shift: true })
    expect(within(dialog).getByRole('link')).toHaveFocus()
    await user.tab()
    expect(closeButton).toHaveFocus()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(firstTrigger).toHaveFocus())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(
      within(firstCard).getByRole('button', { name: 'View less' }),
    ).toHaveAttribute('aria-expanded', 'true')

    const secondTrigger = within(secondCard).getByRole('button', {
      name: 'Open record',
    })
    await user.click(secondTrigger)
    const secondDialog = await screen.findByRole('dialog', {
      name: secondPatient.name,
    })
    expect(
      within(secondDialog).getByText(`Patient ID: ${secondPatient.id}`),
    ).toBeVisible()
    expect(
      within(secondDialog).getByText('No description available.'),
    ).toBeVisible()
    expect(
      within(secondDialog).getByText('No website available.'),
    ).toBeVisible()
    expect(
      within(secondDialog).queryByText(patientFixture.description),
    ).not.toBeInTheDocument()

    await user.click(
      within(secondDialog).getByRole('button', { name: 'Close' }),
    )
    await waitFor(() => expect(secondTrigger).toHaveFocus())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('keeps the selected record current when refreshed patients change order and details', async () => {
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
    const trigger = within(firstCard).getByRole('button', {
      name: 'Open record',
    })
    await user.click(trigger)

    fetchMock.mockResolvedValueOnce(
      Response.json([
        secondPatient,
        {
          ...patientFixture,
          name: 'Updated patient 001',
          description: 'Updated fictional record.',
        },
      ]),
    )
    await queryClient.refetchQueries()

    const dialog = await screen.findByRole('dialog', {
      name: 'Updated patient 001',
    })
    expect(within(dialog).getByText('Updated fictional record.')).toBeVisible()
    expect(
      within(dialog).getByText(`Patient ID: ${patientFixture.id}`),
    ).toBeVisible()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(trigger).toHaveFocus())
  })

  it.each([false, true])(
    'keeps a removed record closed when it returns (empty directory: %s)',
    async (emptyDirectory) => {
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
      await user.click(
        within(firstCard).getByRole('button', { name: 'Open record' }),
      )
      await screen.findByRole('dialog', { name: patientFixture.name })

      fetchMock.mockResolvedValueOnce(
        Response.json(emptyDirectory ? [] : [secondPatient]),
      )
      await act(async () => {
        await queryClient.refetchQueries()
      })
      await waitFor(() =>
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
      )
      expect(firstCard).not.toBeInTheDocument()
      const directory = screen.getByRole('region', {
        name: 'Patient directory',
      })
      await waitFor(() => expect(directory).toHaveFocus())

      fetchMock.mockResolvedValueOnce(
        Response.json([patientFixture, secondPatient]),
      )
      await act(async () => {
        await queryClient.refetchQueries()
      })
      const restoredCard = await screen.findByRole('article', {
        name: patientFixture.name,
        hidden: true,
      })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(directory).toHaveFocus()

      const trigger = within(restoredCard).getByRole('button', {
        name: 'Open record',
      })
      await user.click(trigger)
      await screen.findByRole('dialog', { name: patientFixture.name })
      await user.keyboard('{Escape}')
      await waitFor(() => expect(trigger).toHaveFocus())
    },
  )

  it('keeps the selected record open when a refresh fails', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()
    const card = await screen.findByRole('article', {
      name: patientFixture.name,
    })
    await user.click(within(card).getByRole('button', { name: 'Open record' }))
    const dialog = await screen.findByRole('dialog', {
      name: patientFixture.name,
    })

    fetchMock.mockRejectedValueOnce(new TypeError('Network unavailable'))
    await act(async () => {
      await queryClient.refetchQueries()
    })
    await screen.findByRole('alert', { hidden: true })
    expect(dialog).toBeVisible()
    expect(within(dialog).getByText(patientFixture.description)).toBeVisible()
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
