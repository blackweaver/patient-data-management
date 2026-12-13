import type { RefObject } from 'react'
import { Modal } from '../../components/Modal'
import type { Patient } from './patient.schema'
import { PatientDetails } from './PatientDetails'
import { RecordSummary } from './PatientDialog.styles'

type PatientDialogProps = {
  patient: Patient | undefined
  onClose: () => void
  returnFocusRef: RefObject<HTMLElement | null>
  fallbackFocusRef: RefObject<HTMLElement | null>
}

export const PatientDialog = ({
  patient,
  onClose,
  returnFocusRef,
  fallbackFocusRef,
}: PatientDialogProps) => (
  <Modal
    open={Boolean(patient)}
    onOpenChange={(open) => {
      if (!open) onClose()
    }}
    title={patient?.name ?? 'Patient record'}
    description="Patient record details."
    returnFocusRef={returnFocusRef}
    fallbackFocusRef={fallbackFocusRef}
  >
    {patient && (
      <>
        <RecordSummary>
          <p>Patient ID: {patient.id}</p>
          <p>{patient.description || 'No description available.'}</p>
        </RecordSummary>
        <PatientDetails patient={patient} />
      </>
    )}
  </Modal>
)
