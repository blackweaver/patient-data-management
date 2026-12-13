import styled from 'styled-components'

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
`

export const FieldLabel = styled.label`
  font-weight: var(--font-weight-medium);
  overflow-wrap: anywhere;
`

export const StyledInput = styled.input`
  width: 100%;
  min-width: 0;
  min-height: var(--control-min-height);
  padding: var(--space-2) var(--space-3);
  border: var(--border-width) solid var(--color-control-border);
  border-radius: var(--radius-control);
  color: var(--color-text);
  background: var(--color-surface);
  transition: border-color var(--duration-fast);

  &::placeholder {
    color: var(--color-text-muted);
  }

  &:hover:not(:disabled):not([aria-invalid='true']) {
    border-color: var(--color-primary);
  }

  &[aria-invalid='true'] {
    border-color: var(--color-danger);
  }

  &:focus-visible {
    outline: var(--focus-width) solid var(--color-primary);
    outline-offset: var(--focus-offset);
  }

  &:read-only {
    background: var(--color-bg);
  }

  &:disabled {
    color: var(--color-disabled-text);
    background: var(--color-disabled-bg);
    cursor: not-allowed;
  }
`

export const FieldMessage = styled.p<{ $error?: boolean }>`
  color: ${({ $error }) =>
    $error ? 'var(--color-danger)' : 'var(--color-text-muted)'};
  font-size: var(--font-size-small);
  overflow-wrap: anywhere;
`
