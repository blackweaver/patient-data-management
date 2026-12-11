import type { Patient } from './patient.schema'

export const patientFixture: Patient = {
  id: 'remote-001',
  name: 'Patient 001',
  createdAt: '2026-01-01T12:00:00.000Z',
  avatar: 'https://example.com/avatar-001.png',
  description: 'Fictional patient record for automated tests.',
  website: 'https://example.com/patients/001',
}
