import styled from 'styled-components'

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
