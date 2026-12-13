import styled from 'styled-components'

export const PageLayout = styled.div`
  .skip-link {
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
  }

  > header {
    border-bottom: var(--border-width) solid var(--color-border);
    background: var(--color-surface);
  }

  .header-content {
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
  }

  .brand-mark {
    display: block;
    width: 18.75rem;
    max-width: 100%;
    height: auto;
  }

  > main {
    max-width: var(--layout-max-width);
    margin-inline: auto;
    padding: var(--space-8) var(--space-4) var(--space-12);

    @media (min-width: 48rem) {
      padding: var(--space-16) var(--space-8);
    }
  }

  .page-intro {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-4);
    margin-bottom: var(--space-12);
  }

  h1 {
    font-size: var(--font-size-title);
    font-weight: var(--font-weight-semibold);
  }

  .page-actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  .storage-warning {
    margin-bottom: var(--space-6);
    padding: var(--space-4);
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius-control);
    background: var(--color-surface);
    color: var(--color-danger);
  }

  .directory {
    scroll-margin-block: var(--space-4);
    border-radius: var(--radius-control);
  }

  .directory-heading {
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
  }

  .record-count {
    color: var(--color-text-muted);
    font-size: var(--font-size-small);
  }

  .query-state {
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

    p[role='status']:empty {
      position: absolute;
    }
  }

  .patient-list {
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
  }

  .pagination {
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
  }
`
