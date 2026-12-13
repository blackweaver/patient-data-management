import * as Dialog from '@radix-ui/react-dialog'
import styled, { keyframes } from 'styled-components'

const enter = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`

export const ModalOverlay = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  z-index: 2;
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  place-items: center;
  padding: clamp(var(--space-3), 4vw, var(--space-4));
  background: color-mix(in srgb, var(--color-text) 45%, transparent);

  > .modal-content {
    width: min(100%, 36rem);
    min-width: 0;
    max-height: 100%;
    overflow: auto;
    overscroll-behavior: contain;
    scroll-padding: var(--space-4);
    padding: clamp(var(--space-4), 4vw, var(--space-6));
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius-card);
    color: var(--color-text);
    background: var(--color-surface);
    box-shadow: var(--shadow-card);
    overflow-wrap: anywhere;
  }

  > .modal-content[data-state='open'] {
    animation: ${enter} var(--duration-fast) ease-out;
  }

  .modal-header {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: var(--space-2) var(--space-4);
  }

  .modal-title {
    flex: 1 1 8rem;
    font-size: var(--font-size-heading);
  }

  .modal-description {
    margin-top: var(--space-2);
    margin-bottom: var(--space-6);
    color: var(--color-text-muted);
  }
`
