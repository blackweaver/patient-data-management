import styled from 'styled-components'
import { Card } from './PatientCard.styles'

export const Skeleton = styled(Card)`
  .avatar,
  .line {
    background: var(--color-disabled-bg);
  }

  .line {
    width: 100%;
    min-width: var(--space-8);
    height: var(--font-size-body);
    border-radius: var(--radius-control);
  }

  .line-short {
    width: 60%;
  }

  .identity .line + .line {
    margin-top: var(--space-2);
  }
`
