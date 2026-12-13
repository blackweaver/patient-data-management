import { createGlobalStyle } from 'styled-components'

export const GlobalStyle = createGlobalStyle`
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  :root {
    color-scheme: light;
    font-family: var(--font-body);
    font-size: var(--font-size-body);
    line-height: var(--line-height-body);
    color: var(--color-text);
    background: var(--color-bg);
    font-synthesis: none;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }

  body {
    margin: 0;
  }

  #root {
    min-height: 100svh;
  }

  h1, h2, h3, p {
    margin: 0;
  }

  h1, h2, h3 {
    line-height: var(--line-height-heading);
    overflow-wrap: anywhere;
  }

  button, input, textarea, select {
    font: inherit;
  }

  a {
    color: var(--color-primary);
  }

  :focus-visible {
    outline: var(--focus-width) solid var(--color-primary);
    outline-offset: var(--focus-offset);
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation: none !important;
      transition: none !important;
      scroll-behavior: auto !important;
    }
  }
`
