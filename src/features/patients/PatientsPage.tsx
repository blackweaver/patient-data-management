import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import brandLogo from '../../assets/patient-management-logo.webp'
import { Button } from '../../components/Button'
import { PatientCard } from './PatientCard'
import { PatientCardSkeleton } from './PatientCardSkeleton'
import { PatientDialog } from './PatientDialog'
import type { PatientFormValues } from './patient.schema'
import {
  Brand,
  BrandMark,
  Directory,
  DirectoryHeading,
  Header,
  HeaderContent,
  Page,
  PageActions,
  PageIntro,
  Pagination,
  PatientList,
  QueryState,
  RecordCount,
  SkipLink,
  StorageWarning,
  Subtitle,
  Title,
} from './PatientsPage.styles'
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
    isFetching,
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
  const [isRequestingNextPage, setIsRequestingNextPage] = useState(false)
  const isNextPagePaused = isRequestingNextPage && fetchStatus === 'paused'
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
    <>
      <SkipLink href="#patient-directory">Skip to patient directory</SkipLink>
      <Header>
        <HeaderContent>
          <Brand>
            <BrandMark
              alt="Patient management"
              src={brandLogo}
              width={600}
              height={201}
            />
          </Brand>
        </HeaderContent>
      </Header>
      <Page>
        <PageIntro>
          <Title>Patients</Title>
          <Subtitle>
            A little clarity. A better overview of every patient.
          </Subtitle>
          <PageActions>
            <Button
              aria-haspopup="dialog"
              onClick={(event) => {
                dialogTriggerRef.current = event.currentTarget
                setSelection({ mode: 'create' })
              }}
            >
              New patient
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                if (window.confirm('Remove all local additions and edits?')) {
                  void resetLocalChanges()
                }
              }}
            >
              Reset local changes
            </Button>
          </PageActions>
        </PageIntro>
        {storageIssue && (
          <StorageWarning role="alert">
            {storageWarnings[storageIssue.operation]}
          </StorageWarning>
        )}
        <Directory
          ref={directoryRef}
          id="patient-directory"
          aria-labelledby="directory-title"
          tabIndex={-1}
        >
          <DirectoryHeading>
            <h2 id="directory-title">Patient directory</h2>
            {(data || patients.length > 0) && (
              <RecordCount>
                {patients.length}{' '}
                {patients.length === 1 ? 'patient' : 'patients'} loaded
              </RecordCount>
            )}
          </DirectoryHeading>
          {isPending && (
            <>
              <QueryState role="status">
                <h3>Loading patients…</h3>
                <p>Please wait while we retrieve the patient directory.</p>
              </QueryState>
              <PatientList aria-hidden="true">
                {Array.from({ length: 6 }, (_, index) => (
                  <li key={index}>
                    <PatientCardSkeleton />
                  </li>
                ))}
              </PatientList>
            </>
          )}
          {isError && !isFetchNextPageError && (
            <QueryState>
              <div role="alert">
                <h3>Unable to load patients</h3>
                <p>
                  We couldn’t retrieve the patient directory. Please try again.
                </p>
              </div>
              <Button disabled={isFetching} onClick={() => void refetch()}>
                {isFetching ? 'Retrying…' : 'Try again'}
              </Button>
            </QueryState>
          )}
          {data && patients.length === 0 && !isError && (
            <QueryState role="status">
              <h3>No patients yet</h3>
              <p>The patient directory is currently empty.</p>
            </QueryState>
          )}
          {patients.length > 0 && (
            <PatientList ref={patientListRef} aria-label="Patients">
              {patients.map((patient) => (
                <li key={patient.id}>
                  <PatientCard
                    patient={patient}
                    onOpenRecord={(event) => {
                      dialogTriggerRef.current = event.currentTarget
                      setSelection({ mode: 'record', patientId: patient.id })
                    }}
                  />
                </li>
              ))}
            </PatientList>
          )}
          {data && patients.length > 0 && (
            <Pagination ref={paginationRef}>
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
                onClick={(event) => {
                  if (!canLoadMore) return

                  loadNextPage({
                    button: event.currentTarget,
                    pageCount: data.pages.length,
                    visibleIds: new Set(patients.map((patient) => patient.id)),
                  })
                }}
              >
                {isFetchNextPageError ? 'Retry loading more' : 'Load more'}
              </Button>
            </Pagination>
          )}
        </Directory>
      </Page>
      <PatientDialog
        mode={selection?.mode}
        patient={selectedPatient}
        patientId={selectedId}
        onEdit={(patientId) => setSelection({ mode: 'edit', patientId })}
        onSave={savePatient}
        onClose={() => setSelection(null)}
        returnFocusRef={dialogTriggerRef}
        fallbackFocusRef={directoryRef}
      />
    </>
  )
}
