import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode, RefObject } from 'react'
import { Button } from './Button'
import { ModalOverlay } from './Modal.styles'

type ModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  returnFocusRef: RefObject<HTMLElement | null>
  fallbackFocusRef?: RefObject<HTMLElement | null>
  children: ReactNode
}

export const Modal = ({
  open,
  onOpenChange,
  title,
  description,
  returnFocusRef,
  fallbackFocusRef,
  children,
}: ModalProps) => {
  const handleCloseAutoFocus = (event: Event) => {
    // A shared modal can be opened by any card, outside Dialog.Trigger.
    const target = returnFocusRef.current?.isConnected
      ? returnFocusRef.current
      : fallbackFocusRef?.current
    if (target?.isConnected) {
      event.preventDefault()
      target.focus()
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <ModalOverlay>
          <Dialog.Content
            className="modal-content"
            onCloseAutoFocus={handleCloseAutoFocus}
          >
            <header className="modal-header">
              <Dialog.Title className="modal-title">{title}</Dialog.Title>
              <Dialog.Close asChild>
                <Button variant="secondary">Close</Button>
              </Dialog.Close>
            </header>
            <Dialog.Description className="modal-description">
              {description}
            </Dialog.Description>
            {children}
          </Dialog.Content>
        </ModalOverlay>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
