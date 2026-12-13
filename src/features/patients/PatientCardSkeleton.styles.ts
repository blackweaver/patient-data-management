import styled from 'styled-components'
import { Avatar } from './PatientCard.styles'

export const SkeletonAvatar = styled(Avatar)`
  background: var(--color-disabled-bg);
`

export const SkeletonLine = styled.div<{ $short?: boolean }>`
  width: ${({ $short }) => ($short ? '60%' : '100%')};
  min-width: var(--space-8);
  height: var(--font-size-body);
  border-radius: var(--radius-control);
  background: var(--color-disabled-bg);

  & + & {
    margin-top: var(--space-2);
  }
`
