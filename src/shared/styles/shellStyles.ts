/** Consolidated `<sbc-side-nav>`, `<sbc-persona-lens>`, `<sbc-guided-tour>`, and DevTools dock layout rules. */
export const PORTFOLIO_SHELL_STYLES = `
  .portfolio-shell {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow-x: clip;
  }

  .portfolio-shell[data-nav-layout="rail"] .portfolio-main,
  .portfolio-shell[data-nav-layout="rail"] .page-footer {
    padding-inline-start: 76px;
  }

  .portfolio-shell[data-nav-layout="bottom-bar"] .page-footer {
    padding-bottom: 5.5rem;
  }

  .portfolio-main {
    flex: 1 0 auto;
    min-width: 0;
  }

  .portfolio-persona-slot,
  .portfolio-tour-slot {
    padding-block: 0.75rem 0.25rem;
  }

  .portfolio-tour-slot[hidden] {
    display: none !important;
  }

  .portfolio-devtools-dock {
    position: fixed;
    inset-inline-end: 1rem;
    bottom: 1rem;
    z-index: var(--z-modal);
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 0.5rem;
    pointer-events: none;
  }

  .portfolio-devtools-dock > * {
    pointer-events: auto;
  }

  .portfolio-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border: 0;
  }
`;
