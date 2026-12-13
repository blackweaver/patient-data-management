import { useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { PatientCard } from './PatientCard'
import { PatientCardSkeleton } from './PatientCardSkeleton'
import { PatientDialog } from './PatientDialog'
import {
  Brand,
  BrandMark,
  Directory,
  DirectoryHeading,
  Header,
  HeaderContent,
  Page,
  PageIntro,
  PatientList,
  QueryState,
  RecordCount,
  SkipLink,
  Subtitle,
  Title,
} from './PatientsPage.styles'
import { mergePatients, usePatientsStore } from './patients.store'
import { usePatientsQuery } from './usePatientsQuery'

export const PatientsPage = () => {
  const { data, isPending, isError, isFetching, refetch } = usePatientsQuery()
  const additions = usePatientsStore((state) => state.additions)
  const edits = usePatientsStore((state) => state.edits)
  const patients = mergePatients(data?.pages.flat() ?? [], additions, edits)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const recordTriggerRef = useRef<HTMLButtonElement | null>(null)
  const directoryRef = useRef<HTMLElement | null>(null)
  const selectedPatient = patients.find((patient) => patient.id === selectedId)

  // Invalidate a missing selection before a later response can restore it.
  if (data && selectedId !== null && !selectedPatient) {
    setSelectedId(null)
  }

  return (
    <>
      <SkipLink href="#patient-directory">Skip to patient directory</SkipLink>
      <Header>
        <HeaderContent>
          <Brand>
            <BrandMark aria-hidden="true">+</BrandMark>
            Patient management
          </Brand>
        </HeaderContent>
      </Header>
      <Page>
        <PageIntro>
          <Title>Patients</Title>
          <Subtitle>
            A little clarity. A better overview of every patient.
          </Subtitle>
        </PageIntro>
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
                      recordTriggerRef.current = event.currentTarget
                      setSelectedId(patient.id)
                    }}
                  />
                </li>
              ))}
            </PatientList>
          )}
        </Directory>
      </Page>
      <PatientDialog
        patient={selectedPatient}
        onClose={() => setSelectedId(null)}
        returnFocusRef={recordTriggerRef}
        fallbackFocusRef={directoryRef}
      />
    </>
  )
}
