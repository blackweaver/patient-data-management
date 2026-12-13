import {
  Brand,
  BrandMark,
  Directory,
  DirectoryHeading,
  Header,
  HeaderContent,
  Page,
  PageIntro,
  PreviewAvatar,
  PreviewCard,
  PreviewDescription,
  PreviewGrid,
  PreviewLabel,
  PreviewName,
  PreviewNotice,
  RecordCount,
  SkipLink,
  Subtitle,
  Title,
} from './PatientsPage.styles'

// Temporary, fictional content for reviewing the layout before PDM-04.
const previewPatients = [
  {
    id: 'preview-01',
    initials: '01',
    name: 'Example patient 01',
    description: 'A short patient summary, with the essentials at a glance.',
  },
  {
    id: 'preview-02',
    initials: '02',
    name: 'Example patient 02',
    description:
      'A longer summary to show how additional information fits naturally within the patient directory.',
  },
  {
    id: 'preview-03',
    initials: '03',
    name: 'Example patient 03 with a longer display name',
    description: 'Patient details will appear here.',
  },
]

export const PatientsPage = () => {
  return (
    <>
      <SkipLink href="#patient-directory">Skip to patient directory</SkipLink>
      <Header>
        <HeaderContent>
          <Brand>
            <BrandMark aria-hidden="true">+</BrandMark>
            Patient management
          </Brand>
          <PreviewLabel>Sample data</PreviewLabel>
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
          aria-describedby="preview-notice"
          tabIndex={-1}
        >
          <DirectoryHeading>
            <h2 id="directory-title">Patient directory</h2>
            <RecordCount>{previewPatients.length} example records</RecordCount>
          </DirectoryHeading>
          <PreviewNotice id="preview-notice">
            You’re viewing fictional sample records for illustration only.
          </PreviewNotice>
          <PreviewGrid aria-label="Example patients">
            {previewPatients.map((patient) => (
              <PreviewCard key={patient.id}>
                <PreviewAvatar aria-hidden="true">
                  {patient.initials}
                </PreviewAvatar>
                <div>
                  <PreviewName>{patient.name}</PreviewName>
                  <PreviewDescription>{patient.description}</PreviewDescription>
                </div>
              </PreviewCard>
            ))}
          </PreviewGrid>
        </Directory>
      </Page>
    </>
  )
}
