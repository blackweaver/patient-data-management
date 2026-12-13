import { useId, useState } from 'react'
import type { MouseEvent } from 'react'
import { Button } from '../../components/Button'
import type { Patient } from './patient.schema'
import { PatientDetails } from './PatientDetails'
import { Card } from './PatientCard.styles'

type PatientCardProps = {
  patient: Patient
  onOpenRecord: (patientId: string, trigger: HTMLButtonElement) => void
}

export const PatientCard = ({ patient, onOpenRecord }: PatientCardProps) => {
  const [expanded, setExpanded] = useState(false)
  const [failedAvatar, setFailedAvatar] = useState<string | null>(null)
  const cardId = useId()
  const nameId = `${cardId}-name`
  const detailsId = `${cardId}-details`

  const handleAvatarError = () => {
    setFailedAvatar(patient.avatar)
  }

  const handleToggleDetails = () => {
    setExpanded((previous) => !previous)
  }

  const handleOpenRecord = (event: MouseEvent<HTMLButtonElement>) => {
    onOpenRecord(patient.id, event.currentTarget)
  }

  return (
    <Card aria-labelledby={nameId}>
      <div className="card-header">
        <span className="avatar" aria-hidden="true">
          {patient.avatar && patient.avatar !== failedAvatar ? (
            <img
              src={patient.avatar}
              alt=""
              loading="lazy"
              onError={handleAvatarError}
            />
          ) : (
            patient.name.slice(0, 1).toUpperCase()
          )}
        </span>
        <div className="identity">
          <h3 id={nameId}>{patient.name}</h3>
          <p className="patient-id">Patient ID: {patient.id}</p>
        </div>
      </div>
      <p className="description">
        {patient.description || 'No description available.'}
      </p>
      <div className="card-actions">
        <Button
          variant="secondary"
          aria-expanded={expanded}
          aria-controls={detailsId}
          onClick={handleToggleDetails}
        >
          {expanded ? 'View less' : 'View more'}
        </Button>
        <Button aria-haspopup="dialog" onClick={handleOpenRecord}>
          Open record
        </Button>
      </div>
      <PatientDetails patient={patient} id={detailsId} hidden={!expanded} />
    </Card>
  )
}
