import { Button } from '../../components/Button'
import { PatientCard } from './PatientCard'
import { PatientCardSkeleton } from './PatientCardSkeleton'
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
import { usePatientsQuery } from './usePatientsQuery'

export const PatientsPage = () => {
  const { data, isPending, isError, isFetching, refetch } = usePatientsQuery()
  const patients = data?.pages.flat() ?? []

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
          id="patient-directory"
          aria-labelledby="directory-title"
          tabIndex={-1}
        >
          <DirectoryHeading>
            <h2 id="directory-title">Patient directory</h2>
            {data && (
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
                  <PatientCard patient={patient} />
                </li>
              ))}
            </PatientList>
          )}
        </Directory>
      </Page>
    </>
  )
}
