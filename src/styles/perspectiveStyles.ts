/** Styles for the Role-Perspective Deep Dive Switcher and responsive perspective container rules. */
export const PORTFOLIO_PERSPECTIVE_STYLES = `
  .perspective-top-band {
    padding: 12px 0 0;
    background: var(--bg);
  }
  .perspective-disclosure {
    background: color-mix(in srgb, var(--surface) 45%, transparent);
    border: 1px solid var(--line-subtle);
    border-radius: 10px;
    padding: 0 0.95rem;
    min-width: 0;
    overflow-wrap: break-word;
    transition: background 140ms var(--ease-spring), border-color 140ms var(--ease-spring);
  }
  .perspective-disclosure[open] {
    background: var(--surface);
    box-shadow: var(--surface-rim);
    border-radius: 14px;
    padding-bottom: 1.15rem;
  }
  .perspective-summary {
    list-style: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 0.45rem 0.75rem;
    min-height: 42px;
    padding: 0.25rem 0;
  }
  .perspective-summary::-webkit-details-marker {
    display: none;
  }
  .perspective-summary-left {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-width: 0;
    flex: 1 1 auto;
    flex-wrap: wrap;
  }
  .perspective-summary-title {
    font: 700 0.76rem/1.2 var(--font-mono);
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--text);
  }
  .perspective-role-badge {
    font: 700 0.72rem/1.2 var(--font-mono);
    padding: 0.18rem 0.55rem;
    border-radius: 999px;
    background: color-mix(in srgb, var(--accent) 16%, var(--bg-alt));
    border: 1px solid var(--line);
    color: var(--accent-strong);
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .perspective-summary-headline {
    font-size: 0.82rem;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
    flex: 1 1 200px;
  }
  .perspective-summary-chip {
    font: 700 0.7rem/1.2 var(--font-mono);
    padding: 0.24rem 0.6rem;
    border-radius: 999px;
    border: 1px solid var(--line-subtle);
    color: var(--accent-cyan);
    white-space: nowrap;
    flex-shrink: 0;
  }
  .perspective-disclosure:not([open]) .perspective-chip-collapse {
    display: none;
  }
  .perspective-disclosure[open] .perspective-chip-expand {
    display: none;
  }
  .perspective-disclosure-body {
    display: grid;
    gap: 0.9rem;
    padding-top: 0.75rem;
    border-top: 1px solid var(--line-subtle);
  }
  .perspective-tabs { display: flex; flex-wrap: wrap; gap: 0.4rem; min-width: 0; }
  .perspective-panel[hidden] { display: none; }
  .perspective-body {
    display: grid; grid-template-columns: 1.35fr 0.95fr; gap: 1.15rem; align-items: start;
    padding-top: 0.85rem; border-top: 1px solid var(--line-subtle);
  }
  .perspective-copy { display: grid; gap: 0.55rem; min-width: 0; }
  .perspective-copy h4 { margin: 0; font-size: 1.06rem; line-height: 1.3; }
  .perspective-bullets {
    margin: 0; padding-left: 1.1rem; display: grid; gap: 0.4rem;
    font-size: 0.87rem; color: var(--text); line-height: 1.5; text-wrap: pretty;
  }
  .perspective-note { margin: 0.15rem 0 0; font: 500 0.74rem/1.45 var(--font-mono); color: var(--muted); }
  .perspective-metrics {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.65rem; min-width: 0;
  }
  .perspective-metric {
    background: var(--bg-alt); border: 1px solid var(--line-subtle); border-radius: 12px;
    padding: 0.75rem 0.85rem; display: grid; gap: 0.2rem; min-width: 0;
  }
  .perspective-metric-val {
    font: 700 0.94rem/1.25 var(--font-mono); font-variant-numeric: tabular-nums; color: var(--accent-strong);
  }
  .perspective-metric-label { font-size: 0.76rem; line-height: 1.35; color: var(--muted); }

  [data-layout-mode="mobile-compact"] .perspective-body,
  [data-layout-mode="tablet-split"] .perspective-body { grid-template-columns: 1fr; }
  [data-layout-mode="mobile-compact"] .perspective-metrics { grid-template-columns: 1fr; }
  [data-layout-mode="mobile-compact"] .perspective-disclosure { padding: 0 0.7rem; }
  [data-layout-mode="mobile-compact"] .perspective-disclosure[open] { padding-bottom: 0.95rem; }
  [data-layout-mode="mobile-compact"] .perspective-summary { flex-wrap: nowrap; gap: 0.35rem; min-height: 40px; padding: 0.2rem 0; }
  [data-layout-mode="mobile-compact"] .perspective-summary-left { flex-wrap: nowrap; gap: 0.35rem; overflow: hidden; }
  [data-layout-mode="mobile-compact"] .perspective-summary-title { font-size: 0.64rem; letter-spacing: 0.02em; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  [data-layout-mode="mobile-compact"] .perspective-role-badge { font-size: 0.66rem; padding: 0.14rem 0.42rem; flex-shrink: 0; }
  [data-layout-mode="mobile-compact"] .perspective-summary-chip { font-size: 0.65rem; padding: 0.18rem 0.45rem; }
  [data-layout-mode="mobile-compact"] .perspective-summary-headline { display: none; }
  @container portfolio-main (max-width: 820px) {
    .perspective-body { grid-template-columns: 1fr; }
  }
  @media (forced-colors: active) {
    .perspective-disclosure, .perspective-metric {
      border: 1px solid CanvasText; box-shadow: none;
    }
  }
`;
