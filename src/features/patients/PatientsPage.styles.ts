import styled from 'styled-components'

// At 48rem, the page gains more breathing room. The grid sizes itself to
// available space, including narrow viewports and browser zoom.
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
  padding: var(--space-4);

  @media (min-width: 48rem) {
    padding-inline: var(--space-8);
  }
`

export const Brand = styled.p`
  display: flex;
  align-items: center;
  gap: var(--space-3);
  font-weight: var(--font-weight-semibold);
`

export const BrandMark = styled.span`
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: var(--control-min-height);
  height: var(--control-min-height);
  border-radius: var(--radius-control);
  color: var(--color-on-primary);
  background: var(--color-primary);
  font-size: var(--font-size-heading);
  line-height: var(--control-min-height);
`

export const PreviewLabel = styled.span`
  padding: var(--space-1) var(--space-3);
  border-radius: var(--radius-pill);
  color: var(--color-primary);
  background: var(--color-primary-soft);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-medium);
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
  gap: var(--space-3);
  margin-bottom: var(--space-12);
`

export const Title = styled.h1`
  font-size: var(--font-size-title);
  font-weight: var(--font-weight-semibold);
`

export const Subtitle = styled.p`
  color: var(--color-text-muted);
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

export const PreviewNotice = styled.p`
  margin-bottom: var(--space-6);
  color: var(--color-text-muted);
  font-size: var(--font-size-small);
`

export const PreviewGrid = styled.ul`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
  gap: var(--space-6);
  margin: 0;
  padding: 0;
  list-style: none;
`

export const PreviewCard = styled.li`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-6);
  min-width: 0;
  padding: var(--space-6);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-card);

  > div {
    min-width: 0;
  }
`

export const PreviewAvatar = styled.span`
  display: grid;
  place-items: center;
  width: var(--avatar-size);
  height: var(--avatar-size);
  border-radius: var(--radius-pill);
  color: var(--color-primary);
  background: var(--color-primary-soft);
  font-size: var(--font-size-small);
  font-weight: var(--font-weight-semibold);
`

export const PreviewName = styled.h3`
  margin-bottom: var(--space-3);
  font-size: var(--font-size-heading);
  font-weight: var(--font-weight-semibold);
`

export const PreviewDescription = styled.p`
  color: var(--color-text-muted);
  overflow-wrap: anywhere;
`
