import { useEffect, useMemo, useRef, useState } from 'react'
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

const storageWarnings = {
  read: 'Saved local changes could not be loaded. You can continue using the directory.',
  write: 'Local changes are only in memory and may be lost when you reload.',
  reset:
    'Local changes were cleared for this session. Previously saved changes may return when you reload.',
}

export const PatientsPage = () => {
  const { data, isPending, isError, isFetching, refetch } = usePatientsQuery()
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
  const selectedId =
    selection && 'patientId' in selection ? selection.patientId : null
  const selectedPatient = patients.find((patient) => patient.id === selectedId)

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
          {isError && (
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
            <PatientList aria-label="Patients">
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
