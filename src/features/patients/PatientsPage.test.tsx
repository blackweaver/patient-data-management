import {
  onlineManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query'
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PatientsPage } from './PatientsPage'
import { PATIENTS_PAGE_SIZE } from './patients.api'
import { patientFixture } from './patients.fixtures'
import { patientChangesStorageKey } from './patients.storage'
import { usePatientsStore } from './patients.store'

const fetchMock = vi.fn<typeof fetch>()
let queryClient: QueryClient

beforeEach(() => {
  localStorage.clear()
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: { request: async (_name: string, commit: () => void) => commit() },
  })
  queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.stubEnv('VITE_PATIENTS_URL', 'https://patients.example.test/users')
})

afterEach(() => {
  queryClient.clear()
  onlineManager.setOnline(true)
  vi.restoreAllMocks()
  Reflect.deleteProperty(navigator, 'locks')
  usePatientsStore.setState(usePatientsStore.getInitialState(), true)
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('PatientsPage persistence integration', () => {
  it('keeps local changes when reset is declined and restores the remote directory when confirmed', async () => {
    const user = userEvent.setup()
    const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true)
    vi.stubGlobal('confirm', confirm)
    const values = {
      name: 'Local patient',
      description: '',
      avatar: null,
      website: null,
    }
    const { addPatient, editPatient } = usePatientsStore.getState()
    await addPatient(values)
    await editPatient(patientFixture.id, { name: 'Edited remote patient' })
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()
    await screen.findByRole('article', { name: 'Edited remote patient' })

    const reset = screen.getByRole('button', { name: 'Reset local changes' })
    await user.click(reset)
    expect(screen.getByRole('article', { name: 'Local patient' })).toBeVisible()
    expect(
      screen.getByRole('article', { name: 'Edited remote patient' }),
    ).toBeVisible()
    expect(localStorage.getItem(patientChangesStorageKey)).not.toBeNull()

    await user.click(reset)
    expect(screen.getAllByRole('article')).toEqual([
      screen.getByRole('article', { name: patientFixture.name }),
    ])
    expect(localStorage.getItem(patientChangesStorageKey)).toBeNull()
    expect(confirm).toHaveBeenCalledTimes(2)
    expect(reset).toHaveFocus()
  })

  it('shows a storage warning and lets the user save in memory when storage is blocked', async () => {
    const user = userEvent.setup()
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Storage blocked', 'SecurityError')
    })
    await usePatientsStore.persist.rehydrate()
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()
    await screen.findByRole('article', { name: patientFixture.name })
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Saved local changes could not be loaded',
    )

    await user.click(screen.getByRole('button', { name: 'New patient' }))
    const form = screen.getByRole('dialog', { name: 'New patient' })
    await user.type(within(form).getByLabelText('Name'), 'Local patient')
    await user.click(within(form).getByRole('button', { name: 'Save patient' }))

    expect(
      await screen.findByRole('article', { name: 'Local patient' }),
    ).toBeVisible()
    expect(screen.getByRole('alert')).toHaveTextContent('only in memory')
  })
})

const renderPage = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <PatientsPage />
    </QueryClientProvider>,
  )

describe('PatientsPage pagination integration', () => {
  const fullPage = [
    patientFixture,
    ...Array.from({ length: PATIENTS_PAGE_SIZE - 1 }, (_, index) => ({
      ...patientFixture,
      id: `page-one-${index}`,
      name: `Page one patient ${index}`,
    })),
  ]
  const nextPatient = {
    ...patientFixture,
    id: 'page-two-patient',
    name: 'Page two patient',
  }

  it('appends one batch when scroll and button triggers overlap, keeping local changes and card focus', async () => {
    const user = userEvent.setup()
    let intersect: ((isIntersecting: boolean) => void) | undefined
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(
          callback: (entries: { isIntersecting: boolean }[]) => void,
        ) {
          intersect = (isIntersecting) => callback([{ isIntersecting }])
        }
        observe() {}
        disconnect() {}
      },
    )
    const { addPatient, editPatient } = usePatientsStore.getState()
    await addPatient({
      name: 'Local patient',
      description: '',
      avatar: null,
      website: null,
    })
    await editPatient(patientFixture.id, { name: 'Edited first patient' })
    await editPatient(nextPatient.id, { name: 'Edited next patient' })
    let resolveResponse: ((response: Response) => void) | undefined
    fetchMock
      .mockResolvedValueOnce(Response.json(fullPage))
      .mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          resolveResponse = resolve
        }),
      )
    renderPage()

    const firstRemote = await screen.findByRole('article', {
      name: 'Edited first patient',
    })
    const toggle = within(firstRemote).getByRole('button', {
      name: 'View more',
    })
    await user.click(toggle)
    const loadMore = screen.getByRole('button', { name: 'Load more' })
    act(() => intersect?.(false))
    expect(fetchMock).toHaveBeenCalledTimes(1)

    act(() => {
      intersect?.(true)
      fireEvent.click(loadMore)
    })
    expect(await screen.findByText('Loading more patients…')).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][0]).toBe(
      'https://patients.example.test/users?page=2&limit=12',
    )
    expect(toggle).toHaveFocus()

    resolveResponse?.(Response.json([patientFixture, nextPatient]))
    const appended = await screen.findByRole('article', {
      name: 'Edited next patient',
    })
    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(PATIENTS_PAGE_SIZE + 2)
    expect(cards[0]).toHaveAccessibleName('Local patient')
    expect(cards[1]).toBe(firstRemote)
    expect(cards.at(-1)).toBe(appended)
    expect(toggle).toHaveFocus()
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('All patients loaded.')).toBeVisible()
    expect(
      screen.queryByRole('button', { name: 'Load more' }),
    ).not.toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('retries only the failed page with the keyboard when observation is unavailable and stops on an empty page', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('IntersectionObserver', undefined)
    fetchMock
      .mockResolvedValueOnce(Response.json(fullPage))
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json([]))
    renderPage()

    const loadMore = await screen.findByRole('button', { name: 'Load more' })
    const cards = screen.getAllByRole('article')
    loadMore.focus()
    await user.keyboard('{Enter}')

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load more patients.',
    )
    expect(screen.getAllByRole('article')).toEqual(cards)
    expect(
      screen.getByRole('button', { name: 'Retry loading more' }),
    ).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(await screen.findByText('All patients loaded.')).toBeVisible()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toEqual(cards)
    expect(loadMore).toHaveFocus()
    expect(loadMore).toHaveAttribute('aria-disabled', 'true')
    await user.keyboard('{Enter}')
    expect(
      fetchMock.mock.calls.map(([url]) => new URL(String(url)).search),
    ).toEqual(['?page=1&limit=12', '?page=2&limit=12', '?page=2&limit=12'])
  })

  it.each([
    { action: 'loading more', failFirst: false },
    { action: 'retrying the failed page', failFirst: true },
  ])(
    'moves keyboard focus to the first new card after $action',
    async ({ failFirst }) => {
      const user = userEvent.setup()
      vi.stubGlobal('IntersectionObserver', undefined)
      const lastPatient = {
        ...patientFixture,
        id: 'last-patient',
        name: 'Last patient',
      }
      fetchMock.mockResolvedValueOnce(Response.json(fullPage))
      if (failFirst) {
        fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }))
      }
      fetchMock.mockResolvedValueOnce(
        Response.json([patientFixture, nextPatient, lastPatient]),
      )
      renderPage()

      const loadMore = await screen.findByRole('button', { name: 'Load more' })
      loadMore.focus()
      await user.keyboard('{Enter}')

      if (failFirst) {
        const retry = await screen.findByRole('button', {
          name: 'Retry loading more',
        })
        expect(retry).toHaveFocus()
        await user.keyboard('{Enter}')
      }

      const firstNewCard = await screen.findByRole('article', {
        name: nextPatient.name,
      })
      expect(
        within(firstNewCard).getByRole('button', { name: 'View more' }),
      ).toHaveFocus()
      await user.tab()
      expect(
        within(firstNewCard).getByRole('button', { name: 'Open record' }),
      ).toHaveFocus()
      await user.tab()
      const lastCard = screen.getByRole('article', { name: lastPatient.name })
      expect(
        within(lastCard).getByRole('button', { name: 'View more' }),
      ).toHaveFocus()
    },
  )

  it('announces paused pagination and resumes loading on reconnect', async () => {
    const user = userEvent.setup()
    vi.stubGlobal('IntersectionObserver', undefined)
    let resolveResponse: ((response: Response) => void) | undefined
    fetchMock
      .mockResolvedValueOnce(Response.json(fullPage))
      .mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          resolveResponse = resolve
        }),
      )
    renderPage()

    const loadMore = await screen.findByRole('button', { name: 'Load more' })
    const existingCards = screen.getAllByRole('article')
    window.dispatchEvent(new Event('offline'))
    await user.click(loadMore)

    const status = screen.getByRole('status')
    await waitFor(() => {
      expect(status).toHaveTextContent(
        'Waiting for a connection to load more patients',
      )
    })
    expect(loadMore).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getAllByRole('article')).toEqual(existingCards)
    expect(fetchMock).toHaveBeenCalledTimes(1)

    await user.tab({ shift: true })
    const lastRecordButton = screen
      .getAllByRole('button', { name: 'Open record' })
      .at(-1)
    expect(lastRecordButton).toHaveFocus()
    window.dispatchEvent(new Event('online'))
    await waitFor(() =>
      expect(status).toHaveTextContent('Loading more patients…'),
    )

    resolveResponse?.(Response.json([nextPatient]))
    expect(
      await screen.findByRole('article', { name: nextPatient.name }),
    ).toBeVisible()
    expect(status).toHaveTextContent('All patients loaded.')
    expect(lastRecordButton).toHaveFocus()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })
})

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

  it('explains an offline start and loads the directory after reconnecting', async () => {
    onlineManager.setOnline(false)
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent(
      'The patient directory will load when you reconnect.',
    )
    expect(fetchMock).not.toHaveBeenCalled()

    window.dispatchEvent(new Event('online'))
    expect(
      await screen.findByRole('article', { name: patientFixture.name }),
    ).toBeVisible()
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

    expect(within(firstCard).getByRole('link')).toHaveAttribute(
      'href',
      patientFixture.website,
    )
    await user.keyboard(' ')
    expect(firstToggle).toHaveAttribute('aria-expanded', 'false')
    expect(within(firstCard).queryByRole('link')).not.toBeInTheDocument()
    await user.keyboard('{Enter}')
    expect(firstToggle).toHaveAttribute('aria-expanded', 'true')
    expect(firstToggle).toHaveFocus()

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
    expect(within(dialog).getByRole('button', { name: 'Edit' })).toHaveFocus()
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

  it('keeps a removed record closed when it returns after an empty refresh', async () => {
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

    fetchMock.mockResolvedValueOnce(Response.json([]))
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
  })

  it('keeps the selected record and cached directory when a refresh fails', async () => {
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
    expect(
      await screen.findByRole('alert', { hidden: true }),
    ).toHaveTextContent('Unable to load patients')
    expect(dialog).toBeVisible()
    expect(within(dialog).getByText(patientFixture.description)).toBeVisible()

    await user.keyboard('{Escape}')
    expect(await screen.findByRole('alert')).toBeVisible()
    expect(card).toBeVisible()
  })

  it('recovers from an HTTP failure through the retry button', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 503 }))
    renderPage()

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load patients',
    )
    expect(screen.queryByText('No patients yet')).not.toBeInTheDocument()

    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    screen.getByRole('button', { name: 'Try again' }).focus()
    await user.keyboard('{Enter}')

    expect(
      await screen.findByRole('heading', { name: patientFixture.name }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Patient directory' }),
    ).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('button', { name: 'View more' })).toHaveFocus()
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it.each([
    { connection: 'online', startsOffline: false },
    { connection: 'offline', startsOffline: true },
  ])(
    'keeps keyboard focus through a failed retry started $connection',
    async ({ startsOffline }) => {
      const user = userEvent.setup()
      let resolveResponse: ((response: Response) => void) | undefined
      fetchMock
        .mockResolvedValueOnce(new Response(null, { status: 503 }))
        .mockReturnValueOnce(
          new Promise<Response>((resolve) => {
            resolveResponse = resolve
          }),
        )
        .mockResolvedValueOnce(Response.json([patientFixture]))
      renderPage()

      const retry = await screen.findByRole('button', { name: 'Try again' })
      if (startsOffline) window.dispatchEvent(new Event('offline'))
      retry.focus()
      await user.keyboard('{Enter}')

      if (startsOffline) {
        expect(screen.getByRole('status')).toHaveTextContent(
          'Waiting for a connection to retry loading patients.',
        )
        expect(retry).toHaveFocus()
        expect(retry).toHaveAttribute('aria-disabled', 'true')
        expect(fetchMock).toHaveBeenCalledTimes(1)
        window.dispatchEvent(new Event('online'))
      }

      await waitFor(() => {
        expect(screen.getByRole('status')).toHaveTextContent(
          'Retrying to load patients…',
        )
        expect(fetchMock).toHaveBeenCalledTimes(2)
      })
      expect(retry).toHaveFocus()
      expect(retry).toHaveAttribute('aria-disabled', 'true')
      await user.keyboard('{Enter}')
      expect(fetchMock).toHaveBeenCalledTimes(2)

      resolveResponse?.(new Response(null, { status: 503 }))
      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Unable to load patients',
      )
      expect(retry).toHaveFocus()
      expect(retry).toHaveAttribute('aria-disabled', 'false')
      await user.keyboard('{Enter}')

      expect(
        await screen.findByRole('article', { name: patientFixture.name }),
      ).toBeVisible()
      expect(
        screen.getByRole('region', { name: 'Patient directory' }),
      ).toHaveFocus()
      expect(fetchMock).toHaveBeenCalledTimes(3)
    },
  )

  it('cancels the request when the directory unmounts', async () => {
    fetchMock.mockReturnValue(new Promise(() => {}))
    const page = renderPage()
    const signal = fetchMock.mock.calls[0][1]?.signal

    page.unmount()

    await waitFor(() => expect(signal?.aborted).toBe(true))
  })
})

describe('PatientsPage create and edit integration', () => {
  it('validates, saves, and restores a new patient at the start of the directory', async () => {
    const user = userEvent.setup()
    const confirm = vi.fn()
    vi.stubGlobal('confirm', confirm)
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    const page = renderPage()
    await screen.findByRole('article', { name: patientFixture.name })

    const trigger = screen.getByRole('button', { name: 'New patient' })
    trigger.focus()
    await user.keyboard('{Enter}')
    const form = screen.getByRole('dialog', { name: 'New patient' })
    const name = within(form).getByLabelText('Name')
    await user.keyboard('{Enter}')
    expect(name).toHaveFocus()
    expect(name).toHaveAccessibleDescription('Enter a patient name.')
    await user.type(name, ' Local patient ')
    await user.keyboard('{Enter}')

    await waitFor(() => expect(trigger).toHaveFocus())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const [first, second] = screen.getAllByRole('article')
    expect(first).toHaveAccessibleName('Local patient')
    expect(first).toHaveTextContent(/Patient ID: local-/)
    expect(second).toHaveAccessibleName(patientFixture.name)

    await user.click(trigger)
    const nextForm = screen.getByRole('dialog', { name: 'New patient' })
    expect(within(nextForm).getByLabelText('Name')).toHaveValue('')
    await user.click(within(nextForm).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(confirm).not.toHaveBeenCalled()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    page.unmount()
    usePatientsStore.setState(usePatientsStore.getInitialState(), true)
    queryClient.clear()
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    renderPage()

    await screen.findByRole('article', { name: patientFixture.name })
    expect(screen.getAllByRole('article')).toEqual([
      screen.getByRole('article', { name: 'Local patient' }),
      screen.getByRole('article', { name: patientFixture.name }),
    ])
  })

  it('restores an edited record alongside fresh remote fields after reloading', async () => {
    const user = userEvent.setup()
    fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
    const page = renderPage()
    const card = await screen.findByRole('article', {
      name: patientFixture.name,
    })
    const trigger = within(card).getByRole('button', { name: 'Open record' })

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    const form = screen.getByRole('dialog', { name: 'Edit patient' })
    const name = within(form).getByLabelText('Name')
    expect(name).toHaveValue(patientFixture.name)
    expect(name).toHaveFocus()
    const description = within(form).getByLabelText('Description')
    expect(description).toHaveValue(patientFixture.description)
    await user.clear(name)
    await user.type(name, 'Updated patient')
    await user.clear(description)
    await user.type(description, 'Updated fictional record.')
    await user.click(within(form).getByRole('button', { name: 'Save patient' }))

    await waitFor(() => expect(trigger).toHaveFocus())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('article')).toEqual([card])
    expect(card).toHaveAccessibleName('Updated patient')
    expect(card).toHaveTextContent('Updated fictional record.')

    await user.click(trigger)
    const record = screen.getByRole('dialog', { name: 'Updated patient' })
    expect(
      within(record).getByText(`Patient ID: ${patientFixture.id}`),
    ).toBeVisible()
    expect(within(record).getByText('Updated fictional record.')).toBeVisible()
    expect(fetchMock).toHaveBeenCalledTimes(1)

    page.unmount()
    usePatientsStore.setState(usePatientsStore.getInitialState(), true)
    queryClient.clear()
    const website = 'https://example.test/refreshed'
    fetchMock.mockResolvedValueOnce(
      Response.json([{ ...patientFixture, website }]),
    )
    renderPage()

    const restored = await screen.findByRole('article', {
      name: 'Updated patient',
    })
    expect(screen.getAllByRole('article')).toEqual([restored])
    await user.click(
      within(restored).getByRole('button', { name: 'Open record' }),
    )
    const restoredRecord = screen.getByRole('dialog', {
      name: 'Updated patient',
    })
    expect(
      within(restoredRecord).getByText('Updated fictional record.'),
    ).toBeVisible()
    expect(within(restoredRecord).getByRole('link')).toHaveAttribute(
      'href',
      website,
    )
  })

  it('lets the user save the preserved draft when a missing patient returns', async () => {
    const user = userEvent.setup()
    const confirm = vi.fn().mockReturnValue(false)
    vi.stubGlobal('confirm', confirm)
    const otherPatient = {
      ...patientFixture,
      id: 'remote-002',
      name: 'Patient 002',
    }
    fetchMock
      .mockResolvedValueOnce(Response.json([patientFixture]))
      .mockResolvedValueOnce(Response.json([otherPatient]))
      .mockResolvedValueOnce(Response.json([otherPatient, patientFixture]))
    renderPage()
    const card = await screen.findByRole('article', {
      name: patientFixture.name,
    })
    await user.click(within(card).getByRole('button', { name: 'Open record' }))
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit patient' })
    const name = within(dialog).getByLabelText('Name')
    const save = within(dialog).getByRole('button', { name: 'Save patient' })
    await user.clear(name)
    await user.type(name, 'Draft name')

    await act(async () => {
      await queryClient.refetchQueries()
    })
    expect(await within(dialog).findByRole('status')).toHaveTextContent(
      'This patient is temporarily unavailable.',
    )
    expect(name).toHaveValue('Draft name')
    expect(save).toBeDisabled()
    await user.keyboard('{Enter}')
    expect(dialog).toBeVisible()
    expect(confirm).not.toHaveBeenCalled()

    await user.keyboard('{Escape}')
    expect(confirm).toHaveBeenCalledExactlyOnceWith('Discard unsaved changes?')
    expect(dialog).toBeVisible()
    expect(name).toHaveValue('Draft name')

    await act(async () => {
      await queryClient.refetchQueries()
    })
    await waitFor(() => expect(save).toBeEnabled())
    expect(within(dialog).getByRole('status')).toBeEmptyDOMElement()
    expect(name).toHaveValue('Draft name')
    await user.click(save)
    expect(confirm).toHaveBeenCalledTimes(1)

    const restoredCard = await screen.findByRole('article', {
      name: 'Draft name',
    })
    expect(restoredCard).toHaveTextContent(`Patient ID: ${patientFixture.id}`)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('combines a name change and a cleared website with fresh remote fields', async () => {
    const user = userEvent.setup()
    const refreshedPatient = {
      ...patientFixture,
      description: 'Refreshed fictional record.',
      website: 'https://example.test/refreshed',
    }
    fetchMock
      .mockResolvedValueOnce(Response.json([patientFixture]))
      .mockResolvedValueOnce(Response.json([refreshedPatient]))
    renderPage()
    const card = await screen.findByRole('article', {
      name: patientFixture.name,
    })
    const trigger = within(card).getByRole('button', { name: 'Open record' })
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Edit' }))
    const form = screen.getByRole('dialog', { name: 'Edit patient' })

    const name = within(form).getByLabelText('Name')
    await user.clear(name)
    await user.type(name, 'Updated patient')
    await user.clear(within(form).getByLabelText('Website'))

    await act(async () => {
      await queryClient.refetchQueries()
    })
    await screen.findByText(refreshedPatient.description)
    await user.click(within(form).getByRole('button', { name: 'Save patient' }))
    await user.click(trigger)

    const record = screen.getByRole('dialog', {
      name: 'Updated patient',
    })
    expect(within(record).getByText(refreshedPatient.description)).toBeVisible()
    expect(within(record).getByText('No website available.')).toBeVisible()
  })

  it.each(['Cancel', 'outside the dialog'])(
    'confirms before discarding a dirty edit via %s',
    async (dismissal) => {
      const user = userEvent.setup()
      const confirm = vi
        .fn()
        .mockReturnValueOnce(false)
        .mockReturnValueOnce(true)
      vi.stubGlobal('confirm', confirm)
      fetchMock.mockResolvedValueOnce(Response.json([patientFixture]))
      renderPage()
      const card = await screen.findByRole('article', {
        name: patientFixture.name,
      })
      const trigger = within(card).getByRole('button', { name: 'Open record' })
      await user.click(trigger)
      await user.click(screen.getByRole('button', { name: 'Edit' }))

      const form = screen.getByRole('dialog', { name: 'Edit patient' })
      const name = within(form).getByLabelText('Name')
      await user.clear(name)
      await user.type(name, 'Unsaved name')
      const dismiss = async () => {
        if (dismissal === 'outside the dialog') {
          await act(async () => {
            fireEvent.pointerDown(document.body, {
              pointerType: 'mouse',
              button: 0,
            })
            fireEvent.click(document.body)
          })
        } else {
          await user.click(
            within(form).getByRole('button', { name: dismissal }),
          )
        }
      }

      await dismiss()
      expect(confirm).toHaveBeenCalledTimes(1)
      expect(form).toBeVisible()
      expect(name).toHaveValue('Unsaved name')

      await dismiss()
      expect(confirm).toHaveBeenCalledTimes(2)
      await waitFor(() => expect(trigger).toHaveFocus())
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(card).toHaveAccessibleName(patientFixture.name)
    },
  )
})
