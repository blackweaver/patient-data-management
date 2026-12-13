import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import type { MouseEvent } from 'react'
import brandLogo from '../../assets/patient-management-logo.webp'
import { Button } from '../../components/Button'
import { PatientCard } from './PatientCard'
import { PatientCardSkeleton } from './PatientCardSkeleton'
import { PatientDialog } from './PatientDialog'
import type { PatientFormValues } from './patient.schema'
import { PageLayout } from './PatientsPage.styles'
import { patientChangesStorageKey } from './patients.storage'
import { mergePatients, usePatientsStore } from './patients.store'
import { usePatientsQuery } from './usePatientsQuery'

type PatientDialogSelection =
  { mode: 'create' } | { mode: 'record' | 'edit'; patientId: string }

type PaginationFocus = {
  button: HTMLButtonElement
  pageCount: number
  visibleIds: ReadonlySet<string>
}

const storageWarnings = {
  read: 'Saved local changes could not be loaded. You can continue using the directory.',
  write: 'Local changes are only in memory and may be lost when you reload.',
  reset:
    'Local changes were cleared for this session. Previously saved changes may return when you reload.',
}

export const PatientsPage = () => {
  const {
    data,
    isPending,
    isError,
    fetchStatus,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    refetch,
  } = usePatientsQuery()
  const additions = usePatientsStore((state) => state.additions)
  const edits = usePatientsStore((state) => state.edits)
  const addPatient = usePatientsStore((state) => state.addPatient)
  const editPatient = usePatientsStore((state) => state.editPatient)
  const resetLocalChanges = usePatientsStore((state) => state.resetLocalChanges)
  const storageIssue = usePatientsStore((state) => state.storageIssue)
  const patients = useMemo(
    () => mergePatients(data?.pages.flat() ?? [], additions, edits),
    [data, additions, edits],
  )
  const [selection, setSelection] = useState<PatientDialogSelection | null>(
    null,
  )
  const dialogTriggerRef = useRef<HTMLButtonElement | null>(null)
  const directoryRef = useRef<HTMLElement | null>(null)
  const patientListRef = useRef<HTMLUListElement | null>(null)
  const paginationRef = useRef<HTMLDivElement | null>(null)
  const paginationRequestRef = useRef<{ focus?: PaginationFocus } | null>(null)
  const [isRetryingDirectory, setIsRetryingDirectory] = useState(false)
  const [isRequestingNextPage, setIsRequestingNextPage] = useState(false)
  const isNextPagePaused = isRequestingNextPage && fetchStatus === 'paused'
  const isQueryPaused = fetchStatus === 'paused'
  const isDirectoryRetryUnavailable =
    isRetryingDirectory || fetchStatus !== 'idle'
  const canLoadMore = hasNextPage && fetchStatus === 'idle'
  const selectedId =
    selection && 'patientId' in selection ? selection.patientId : null
  const selectedPatient = patients.find((patient) => patient.id === selectedId)

  const loadNextPage = useCallback(
    (focus?: PaginationFocus) => {
      if (paginationRequestRef.current) return

      paginationRequestRef.current = { focus }
      setIsRequestingNextPage(true)
      void fetchNextPage({ cancelRefetch: false }).then((result) => {
        if (
          !focus ||
          !result.data ||
          result.data.pages.length <= focus.pageCount
        ) {
          paginationRequestRef.current = null
        }
        setIsRequestingNextPage(false)
      })
    },
    [fetchNextPage],
  )

  useLayoutEffect(() => {
    const focus = paginationRequestRef.current?.focus
    if (!focus || !data || data.pages.length <= focus.pageCount) return

    paginationRequestRef.current = null
    if (document.activeElement !== focus.button) return

    const appendedIds = new Set(
      data.pages
        .slice(focus.pageCount)
        .flat()
        .map((patient) => patient.id),
    )
    const firstNewIndex = patients.findIndex(
      ({ id }) => appendedIds.has(id) && !focus.visibleIds.has(id),
    )
    if (firstNewIndex < 0) return

    const target = patientListRef.current?.children
      .item(firstNewIndex)
      ?.querySelector('button')
    target?.focus({ preventScroll: true })
    target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  }, [data, patients])

  useEffect(() => {
    const target = paginationRef.current
    if (
      !target ||
      !canLoadMore ||
      isError ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect()
          loadNextPage()
        }
      },
      { rootMargin: '0px 0px 200px 0px' },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [canLoadMore, data, isError, loadNextPage])

  useEffect(() => {
    const syncChanges = (event: StorageEvent) => {
      if (event.key === patientChangesStorageKey || event.key === null) {
        void usePatientsStore.persist.rehydrate()
      }
    }

    window.addEventListener('storage', syncChanges)
    void usePatientsStore.persist.rehydrate()
    return () => window.removeEventListener('storage', syncChanges)
  }, [])

  // A missing record should stay closed if it returns. An editor keeps its draft.
  if (data && selection?.mode === 'record' && !selectedPatient) {
    setSelection(null)
  }

  const handleCreate = (event: MouseEvent<HTMLButtonElement>) => {
    dialogTriggerRef.current = event.currentTarget
    setSelection({ mode: 'create' })
  }

  const handleOpenRecord = (patientId: string, trigger: HTMLButtonElement) => {
    dialogTriggerRef.current = trigger
    setSelection({ mode: 'record', patientId })
  }

  const handleEdit = (patientId: string) => {
    setSelection({ mode: 'edit', patientId })
  }

  const handleClose = () => {
    setSelection(null)
  }

  const handleResetLocalChanges = () => {
    if (window.confirm('Remove all local additions and edits?')) {
      void resetLocalChanges()
    }
  }

  const handleRetry = async (event: MouseEvent<HTMLButtonElement>) => {
    if (isDirectoryRetryUnavailable) return

    const trigger = event.currentTarget
    setIsRetryingDirectory(true)
    try {
      const result = await refetch({ cancelRefetch: false })
      if (result.isSuccess && document.activeElement === trigger) {
        directoryRef.current?.focus()
      }
    } finally {
      setIsRetryingDirectory(false)
    }
  }

  const handleLoadMore = (event: MouseEvent<HTMLButtonElement>) => {
    if (!data || !canLoadMore) return

    loadNextPage({
      button: event.currentTarget,
      pageCount: data.pages.length,
      visibleIds: new Set(patients.map((patient) => patient.id)),
    })
  }

  const savePatient = (
    values: PatientFormValues,
    changes?: Partial<PatientFormValues>,
  ) => {
    if (selection?.mode === 'create') {
      void addPatient(values)
    } else if (selection?.mode === 'edit' && selectedPatient && changes) {
      void editPatient(selectedPatient.id, changes)
    } else {
      return
    }
    setSelection(null)
  }

  return (
    <PageLayout>
      <a className="skip-link" href="#patient-directory">
        Skip to patient directory
      </a>
      <header>
        <div className="header-content">
          <img
            className="brand-mark"
            alt="Patient management"
            src={brandLogo}
            width={600}
            height={201}
          />
        </div>
      </header>
      <main>
        <div className="page-intro">
          <h1>Patients</h1>
          <div className="page-actions">
            <Button aria-haspopup="dialog" onClick={handleCreate}>
              New patient
            </Button>
            <Button variant="secondary" onClick={handleResetLocalChanges}>
              Reset local changes
            </Button>
          </div>
        </div>
        {storageIssue && (
          <p className="storage-warning" role="alert">
            {storageWarnings[storageIssue.operation]}
          </p>
        )}
        <section
          className="directory"
          ref={directoryRef}
          id="patient-directory"
          aria-labelledby="directory-title"
          tabIndex={-1}
        >
          <div className="directory-heading">
            <h2 id="directory-title">Patient directory</h2>
            {(data || patients.length > 0) && (
              <p className="record-count">
                {patients.length}{' '}
                {patients.length === 1 ? 'patient' : 'patients'} loaded
              </p>
            )}
          </div>
          {isPending && !isRetryingDirectory && (
            <>
              <div className="query-state" role="status">
                <h3>
                  {isQueryPaused
                    ? 'Waiting for a connection'
                    : 'Loading patients…'}
                </h3>
                <p>
                  {isQueryPaused
                    ? 'The patient directory will load when you reconnect.'
                    : 'Please wait while we retrieve the patient directory.'}
                </p>
              </div>
              <ul className="patient-list" aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <li key={index}>
                    <PatientCardSkeleton />
                  </li>
                ))}
              </ul>
            </>
          )}
          {(isRetryingDirectory || (isError && !isFetchNextPageError)) && (
            <div className="query-state">
              {!isDirectoryRetryUnavailable && (
                <div role="alert">
                  <h3>Unable to load patients</h3>
                  <p>
                    We couldn’t retrieve the patient directory. Please try
                    again.
                  </p>
                </div>
              )}
              <p role="status">
                {isQueryPaused
                  ? 'Waiting for a connection to retry loading patients.'
                  : isDirectoryRetryUnavailable && 'Retrying to load patients…'}
              </p>
              <Button
                aria-disabled={isDirectoryRetryUnavailable}
                onClick={handleRetry}
              >
                Try again
              </Button>
            </div>
          )}
          {data && patients.length === 0 && !isError && (
            <div className="query-state" role="status">
              <h3>No patients yet</h3>
              <p>The patient directory is currently empty.</p>
            </div>
          )}
          {patients.length > 0 && (
            <ul
              className="patient-list"
              ref={patientListRef}
              role="list"
              aria-label="Patients"
            >
              {patients.map((patient) => (
                <li key={patient.id}>
                  <PatientCard
                    patient={patient}
                    onOpenRecord={handleOpenRecord}
                  />
                </li>
              ))}
            </ul>
          )}
          {data && patients.length > 0 && (
            <div className="pagination" ref={paginationRef}>
              <p role="status">
                {isNextPagePaused
                  ? 'Waiting for a connection to load more patients.'
                  : isFetchingNextPage
                    ? 'Loading more patients…'
                    : !hasNextPage && 'All patients loaded.'}
              </p>
              {isFetchNextPageError && fetchStatus === 'idle' && (
                <p role="alert">Unable to load more patients.</p>
              )}
              <Button
                variant="secondary"
                aria-disabled={!canLoadMore}
                className={hasNextPage ? undefined : 'pagination-complete'}
                tabIndex={hasNextPage ? undefined : -1}
                onClick={handleLoadMore}
              >
                {isFetchNextPageError ? 'Retry loading more' : 'Load more'}
              </Button>
            </div>
          )}
        </section>
      </main>
      <PatientDialog
        mode={selection?.mode}
        patient={selectedPatient}
        patientId={selectedId}
        onEdit={handleEdit}
        onSave={savePatient}
        onClose={handleClose}
        returnFocusRef={dialogTriggerRef}
        fallbackFocusRef={directoryRef}
      />
    </PageLayout>
  )
}
