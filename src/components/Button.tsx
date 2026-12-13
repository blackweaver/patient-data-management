import type { ComponentPropsWithRef } from 'react'
import { StyledButton } from './Button.styles'

type ButtonProps = ComponentPropsWithRef<'button'> & {
  variant?: 'primary' | 'secondary'
}

export const Button = ({
  type = 'button',
  variant = 'primary',
  className,
  ...props
}: ButtonProps) => {
  const buttonClass =
    variant === 'secondary'
      ? ['button-secondary', className].filter(Boolean).join(' ')
      : className

  return <StyledButton {...props} type={type} className={buttonClass} />
}
