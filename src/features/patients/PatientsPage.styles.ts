import styled from 'styled-components'

// At 48rem, the page gains more breathing room.
export const SkipLink = styled.a`
  position: absolute;
  z-index: 1;
  top: var(--space-3);
  left: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  transform: translateY(calc(-100% - var(--space-4)));

  &:focus {
    transform: translateY(0);
  }
`

export const Header = styled.header`
  border-bottom: var(--border-width) solid var(--color-border);
  background: var(--color-surface);
`

export const HeaderContent = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  max-width: var(--layout-max-width);
  margin-inline: auto;
  padding: 0 var(--space-4);

  @media (min-width: 48rem) {
    padding-inline: var(--space-8);
  }
`

export const Brand = styled.p`
  display: flex;
  align-items: center;
  max-width: 100%;
`

export const BrandMark = styled.img`
  width: 300px;
  max-width: 100%;
  height: auto;
`

export const Page = styled.main`
  max-width: var(--layout-max-width);
  margin-inline: auto;
  padding: var(--space-8) var(--space-4) var(--space-12);

  @media (min-width: 48rem) {
    padding: var(--space-16) var(--space-8);
  }
`

export const PageIntro = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-flow: dense;
  justify-items: start;
  gap: var(--space-3);
  margin-bottom: var(--space-12);

  @media (min-width: 48rem) {
    grid-template-columns: 1fr 1fr;
  }
`

export const Title = styled.h1`
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
  grid-column: 1;
`

export const Subtitle = styled.p`
  color: var(--color-text-muted);
  grid-column: 1;
`

export const PageActions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);

  @media (min-width: 48rem) {
    justify-content: flex-end;
    justify-self: end;
  }
`

export const StorageWarning = styled.p`
  margin-bottom: var(--space-6);
  padding: var(--space-4);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-danger);
`

export const Directory = styled.section`
  scroll-margin-block: var(--space-4);
  border-radius: var(--radius-control);
`

export const DirectoryHeading = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  margin-bottom: var(--space-3);

  h2 {
    font-size: var(--font-size-heading);
    font-weight: var(--font-weight-semibold);
  }
`

export const RecordCount = styled.p`
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
`

export const QueryState = styled.div`
  display: grid;
  justify-items: start;
  gap: var(--space-4);
  padding: var(--space-6);
  margin-bottom: var(--space-6);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);

  h3 {
    margin-bottom: var(--space-2);
    font-size: var(--font-size-heading);
  }

  p {
    color: var(--color-text-muted);
  }
`

export const PatientList = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  align-items: start;
  gap: var(--space-4);
  margin: 0;
  padding: 0;
  list-style: none;

  > li {
    min-width: 0;
  }
`

export const Pagination = styled.div`
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  margin-top: var(--space-6);
  color: var(--color-text-muted);
  text-align: center;
  overflow-anchor: none;

  p:empty {
    position: absolute;
  }

  /* Keep the end-state button visible until focus moves away. */
  .pagination-complete:not(:focus) {
    display: none;
  }

  [role='alert'] {
    color: var(--color-danger);
  }

  button[aria-disabled='true'] {
    color: var(--color-disabled-text);
    background: var(--color-disabled-bg);
    border-color: var(--color-border);
    cursor: not-allowed;
  }
`
