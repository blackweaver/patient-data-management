import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode, RefObject } from 'react'
import { Button } from './Button'
import {
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalOverlay,
  ModalTitle,
} from './Modal.styles'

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
}: ModalProps) => (
  <Dialog.Root open={open} onOpenChange={onOpenChange}>
    <Dialog.Portal>
      <ModalOverlay />
      <ModalContent
        onCloseAutoFocus={(event) => {
          // A shared modal can be opened by any card, outside Dialog.Trigger.
          const target = returnFocusRef.current?.isConnected
            ? returnFocusRef.current
            : fallbackFocusRef?.current
          if (target?.isConnected) {
            event.preventDefault()
            target.focus()
          }
        }}
      >
        <ModalHeader>
          <ModalTitle>{title}</ModalTitle>
          <Dialog.Close asChild>
            <Button variant="secondary">Close</Button>
          </Dialog.Close>
        </ModalHeader>
        <ModalDescription>{description}</ModalDescription>
        {children}
      </ModalContent>
    </Dialog.Portal>
  </Dialog.Root>
)
