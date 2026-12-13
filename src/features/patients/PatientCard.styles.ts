import styled from 'styled-components'

export const Card = styled.article`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-4);
  min-width: 0;
  padding: var(--space-6);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
  overflow-wrap: anywhere;
`

export const CardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
`

export const Avatar = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: var(--avatar-size);
  height: var(--avatar-size);
  overflow: hidden;
  border-radius: var(--radius-pill);
  background: var(--color-primary-soft);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-semibold);
`

export const AvatarImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`

export const Identity = styled.div`
  flex: 1;
  min-width: 0;
`

export const PatientName = styled.h3`
  margin-bottom: var(--space-1);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-semibold);
`

export const PatientId = styled.p`
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
`

export const Description = styled.p`
  color: var(--color-text-muted);
  white-space: pre-wrap;
`

export const Details = styled.dl`
  display: grid;
  gap: var(--space-4);
  width: 100%;
  margin: 0;
  padding-top: var(--space-4);
  border-top: var(--border-width) solid var(--color-border);

  &[hidden] {
    display: none;
  }

  dt {
    margin-bottom: var(--space-1);
    font-weight: var(--font-weight-semibold);
  }

  dd {
    margin: 0;
    color: var(--color-text-muted);
  }

  a {
    display: inline-block;
    max-width: 100%;
    border-radius: var(--radius-control);
  }
`
