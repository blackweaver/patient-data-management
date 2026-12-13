import type { Patient } from './patient.schema'
import { Details } from './PatientDetails.styles'

type PatientDetailsProps = {
  patient: Patient
  id?: string
  hidden?: boolean
}

const createdDateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const PatientDetails = ({
  patient,
  id,
  hidden,
}: PatientDetailsProps) => (
  <Details id={id} hidden={hidden}>
    <div>
      <dt>Created on</dt>
      <dd>
        <time dateTime={patient.createdAt}>
          {createdDateFormat.format(new Date(patient.createdAt))}
        </time>
      </dd>
    </div>
    <div>
      <dt>Website</dt>
      <dd>
        {patient.website ? (
          <a href={patient.website} target="_blank" rel="noopener noreferrer">
            {patient.website}
            <span> (opens in a new tab)</span>
          </a>
        ) : (
          'No website available.'
        )}
      </dd>
    </div>
  </Details>
)
