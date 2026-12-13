import { useId, useState } from 'react'
import type { MouseEventHandler } from 'react'
import { Button } from '../../components/Button'
import type { Patient } from './patient.schema'
import { PatientDetails } from './PatientDetails'
import {
  Avatar,
  AvatarImage,
  Card,
  CardHeader,
  Description,
  Identity,
  PatientId,
  PatientName,
  ButtonContainer,
} from './PatientCard.styles'

type PatientCardProps = {
  patient: Patient
  onOpenRecord: MouseEventHandler<HTMLButtonElement>
}

export const PatientCard = ({ patient, onOpenRecord }: PatientCardProps) => {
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
      <PatientDetails patient={patient} id={detailsId} hidden={!expanded} />
      <ButtonContainer>
        <Button
          variant="secondary"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={() => setExpanded((previous) => !previous)}
        >
          {expanded ? 'View less' : 'View more'}
        </Button>
        <Button aria-haspopup="dialog" onClick={onOpenRecord}>
          Open record
        </Button>
      </ButtonContainer>
    </Card>
  )
}
