import styled from 'styled-components'

export const DialogBody = styled.div`
  .editor-status:not(:empty) {
    margin-bottom: var(--space-4);
    color: var(--color-text-muted);
  }

  .record-summary {
    display: grid;
    gap: var(--space-4);
    margin-bottom: var(--space-4);
    color: var(--color-text-muted);
    white-space: pre-wrap;
  }

  .record-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: var(--space-6);
  }
`
