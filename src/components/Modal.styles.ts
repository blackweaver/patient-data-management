import * as Dialog from '@radix-ui/react-dialog'
import styled from 'styled-components'

export const ModalOverlay = styled(Dialog.Overlay)`
  position: fixed;
  inset: 0;
  z-index: 1;
  background: color-mix(in srgb, var(--color-text) 45%, transparent);
`

export const ModalContent = styled(Dialog.Content)`
  position: fixed;
  top: 50%;
  left: 50%;
  z-index: 2;
  transform: translate(-50%, -50%);
  box-sizing: border-box;
  width: calc(100% - var(--space-8));
  max-width: 36rem;
  max-height: calc(100dvh - var(--space-8));
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: var(--space-6);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-card);
  color: var(--color-text);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);
  overflow-wrap: anywhere;
`

export const ModalHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: var(--space-4);
`

export const ModalTitle = styled(Dialog.Title)`
  flex: 1;
  min-width: 0;
  font-size: var(--font-size-heading);
`

export const ModalDescription = styled(Dialog.Description)`
  margin-top: var(--space-2);
  margin-bottom: var(--space-6);
  color: var(--color-text-muted);
`
