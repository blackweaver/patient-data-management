import { useId, useState } from 'react'
import { Button } from '../../components/Button'
import type { Patient } from './patient.schema'
import {
  Avatar,
  AvatarImage,
  Card,
  CardHeader,
  Description,
  Details,
  Identity,
  PatientId,
  PatientName,
} from './PatientCard.styles'

type PatientCardProps = {
  patient: Patient
}

const createdDateFormat = new Intl.DateTimeFormat('en', {
  dateStyle: 'medium',
  timeZone: 'UTC',
})

export const PatientCard = ({ patient }: PatientCardProps) => {
  const [expanded, setExpanded] = useState(false)
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null)
  const cardId = useId()
  const nameId = `${cardId}-name`
  const detailsId = `${cardId}-details`

  return (
    <Card aria-labelledby={nameId}>
      <CardHeader>
        <Avatar aria-hidden="true">
          {patient.avatar && patient.avatar !== failedAvatar ? (
            <AvatarImage
              src={patient.avatar}
              alt=""
              loading="lazy"
              onError={() => setFailedAvatar(patient.avatar)}
            />
          ) : (
            patient.name.slice(0, 1).toUpperCase()
          )}
        </Avatar>
        <Identity>
          <PatientName id={nameId}>{patient.name}</PatientName>
          <PatientId>Patient ID: {patient.id}</PatientId>
        </Identity>
      </CardHeader>
      <Description>
        {patient.description || 'No description available.'}
      </Description>
      <Details id={detailsId} hidden={!expanded}>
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
              <a
                href={patient.website}
                target="_blank"
                rel="noopener noreferrer"
              >
                {patient.website}
                <span> (opens in a new tab)</span>
              </a>
            ) : (
              'No website available.'
            )}
          </dd>
        </div>
      </Details>
      <Button
        variant="secondary"
        aria-expanded={expanded}
        aria-controls={detailsId}
        onClick={() => setExpanded((previous) => !previous)}
      >
        {expanded ? 'View less' : 'View more'}
      </Button>
    </Card>
  )
}
