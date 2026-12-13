import { useState } from 'react'
import type { RefObject } from 'react'
import { Button } from '../../components/Button'
import { Modal } from '../../components/Modal'
import type { Patient, PatientFormValues } from './patient.schema'
import { PatientDetails } from './PatientDetails'
import { DialogBody } from './PatientDialog.styles'
import { PatientForm } from './PatientForm'

type PatientDialogProps = {
  mode: 'record' | 'create' | 'edit' | undefined
  patient: Patient | undefined
  patientId: string | null
  onEdit: (patientId: string) => void
  onSave: (
    values: PatientFormValues,
    changes?: Partial<PatientFormValues>,
  ) => void
  onClose: () => void
  returnFocusRef: RefObject<HTMLElement | null>
  fallbackFocusRef: RefObject<HTMLElement | null>
}

export const PatientDialog = ({
  mode,
  patient,
  patientId,
  onEdit,
  onSave,
  onClose,
  returnFocusRef,
  fallbackFocusRef,
}: PatientDialogProps) => {
  const [isDirty, setIsDirty] = useState(false)
  const isCreating = mode === 'create'
  const isEditing = mode === 'edit'
  const showForm = isCreating || isEditing
  const isPatientMissing = isEditing && !patient
  const title = isCreating
    ? 'New patient'
    : isEditing
      ? 'Edit patient'
      : (patient?.name ?? 'Patient record')

  const requestClose = () => {
    if (showForm && isDirty && !window.confirm('Discard unsaved changes?'))
      return

    onClose()
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) requestClose()
  }

  const handleEdit = () => {
    if (patient) onEdit(patient.id)
  }

  return (
    <Modal
      open={showForm || Boolean(patient)}
      onOpenChange={handleOpenChange}
      title={title}
      description={
        showForm
          ? 'Save patient information locally in this browser.'
          : 'Patient record details.'
      }
      returnFocusRef={returnFocusRef}
      fallbackFocusRef={fallbackFocusRef}
    >
      <DialogBody>
        {showForm ? (
          <>
            <p role="status" className="editor-status">
              {isPatientMissing &&
                'This patient is temporarily unavailable. You can save when the record returns.'}
            </p>
            <PatientForm
              patientId={patientId ?? undefined}
              initialValues={patient}
              autoFocusName
              saveDisabled={isPatientMissing}
              onDirtyChange={setIsDirty}
              onSave={onSave}
              onCancel={requestClose}
            />
          </>
        ) : (
          patient && (
            <>
              <div className="record-summary">
                <p>Patient ID: {patient.id}</p>
                <p>{patient.description || 'No description available.'}</p>
              </div>
              <PatientDetails patient={patient} />
              <div className="record-actions">
                <Button onClick={handleEdit}>Edit</Button>
              </div>
            </>
          )
        )}
      </DialogBody>
    </Modal>
  )
}
