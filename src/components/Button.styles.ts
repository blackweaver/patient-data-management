import styled from 'styled-components'

export const StyledButton = styled.button<{
  $variant: 'primary' | 'secondary'
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: var(--control-min-height);
  max-width: 100%;
  padding: var(--space-2) var(--space-4);
  border: var(--border-width) solid var(--color-primary);
  border-radius: var(--radius-control);
  color: ${({ $variant }) =>
    $variant === 'primary'
      ? 'var(--color-on-primary)'
      : 'var(--color-primary)'};
  background: ${({ $variant }) =>
    $variant === 'primary' ? 'var(--color-primary)' : 'var(--color-surface)'};
  font-weight: var(--font-weight-semibold);
  overflow-wrap: anywhere;
  cursor: pointer;
  transition:
    background-color var(--duration-fast),
    border-color var(--duration-fast);

  &:hover:not(:disabled) {
    background: ${({ $variant }) =>
      $variant === 'primary'
        ? 'var(--color-primary-hover)'
        : 'var(--color-primary-soft)'};
    border-color: var(--color-primary-hover);
  }

  &:active:not(:disabled) {
    color: var(--color-on-primary);
    background: var(--color-primary-active);
    border-color: var(--color-primary-active);
  }

  &:focus-visible {
    outline: var(--focus-width) solid var(--color-primary);
    outline-offset: var(--focus-offset);
  }

  &:disabled {
    color: var(--color-disabled-text);
    background: var(--color-disabled-bg);
    border-color: var(--color-border);
    cursor: not-allowed;
  }
`
