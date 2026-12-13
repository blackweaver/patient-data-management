import styled from 'styled-components'
import { StyledInput } from '../../components/Input.styles'

export const Form = styled.form`
  display: grid;
  gap: var(--space-4);
`

export const DescriptionInput = styled(StyledInput)`
  resize: vertical;
`

export const FormActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: var(--space-2);
`
