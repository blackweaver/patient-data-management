import type { ComponentPropsWithRef } from 'react'
import { StyledButton } from './Button.styles'

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary'
}

export const Button = ({
  type = 'button',
  variant = 'primary',
  ...props
}: ButtonProps) => {
  return <StyledButton {...props} type={type} $variant={variant} />
}
