import styled from 'styled-components'

export const StyledButton = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: var(--control-min-height);
  max-width: 100%;
  padding: var(--space-2) var(--space-4);
  border: var(--border-width) solid var(--color-primary);
  border-radius: var(--radius-control);
  color: var(--button-text, var(--color-on-primary));
  background: var(--button-background, var(--color-primary));
  font-weight: var(--font-weight-semibold);
  overflow-wrap: anywhere;
  cursor: pointer;
  transition:
    background-color var(--duration-fast),
    border-color var(--duration-fast);

  &.button-secondary {
    --button-text: var(--color-primary);
    --button-background: var(--color-surface);
    --button-hover-background: var(--color-primary-soft);
  }

  &:hover:not(:disabled, [aria-disabled='true']) {
    background: var(--button-hover-background, var(--color-primary-hover));
    border-color: var(--color-primary-hover);
  }

  &:active:not(:disabled, [aria-disabled='true']) {
    color: var(--color-on-primary);
    background: var(--color-primary-active);
    border-color: var(--color-primary-active);
  }

  &:is(:disabled, [aria-disabled='true']) {
    color: var(--color-disabled-text);
    background: var(--color-disabled-bg);
    border-color: var(--color-border);
    cursor: not-allowed;
  }
`
