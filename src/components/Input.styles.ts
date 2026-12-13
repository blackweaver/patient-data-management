import styled from 'styled-components'

export const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;

  label {
    font-weight: var(--font-weight-medium);
    overflow-wrap: anywhere;
  }

  input,
  textarea {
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

    &:read-only {
      background: var(--color-bg);
    }

    &:disabled {
      color: var(--color-disabled-text);
      background: var(--color-disabled-bg);
      cursor: not-allowed;
    }
  }

  .field-message {
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
    overflow-wrap: anywhere;
  }

  textarea {
    resize: vertical;
  }

  .field-error {
    color: var(--color-danger);
  }
`
