/** Styles for the compact, 1-click dismissible Guided Walkthrough Quest Bar (RFC-005 §2.5). */
export const PORTFOLIO_GUIDED_TOUR_STYLES = `
  .guided-tour-bar[hidden] { display: none; }
  .guided-tour-bar {
    background: color-mix(in srgb, var(--surface) 60%, transparent); border: 1px solid var(--line-subtle); border-radius: 12px;
    padding: 0.75rem 0.95rem; margin: 0 0 1.35rem;
    display: grid; gap: 0.55rem; min-width: 0;
  }
  .guided-tour-head {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.55rem;
  }
  .guided-tour-heading { display: flex; align-items: center; flex-wrap: wrap; gap: 0.55rem; min-width: 0; }
  .tour-progress {
    font: 700 0.72rem/1.2 var(--font-mono); font-variant-numeric: tabular-nums;
    padding: 0.22rem 0.55rem; border-radius: 999px;
    background: var(--bg-alt); border: 1px solid var(--line-subtle); color: var(--accent-cyan);
  }
  .tour-progress.complete { color: var(--status-ok); border-color: rgba(74, 222, 128, 0.35); }
  .tour-dismiss-btn {
    min-height: var(--min-hit-target, 40px); padding: 0.36rem 0.72rem; border-radius: 8px;
    border: 1px solid var(--line-subtle); background: var(--bg-alt); color: var(--muted);
    font: 600 0.74rem/1 var(--font-mono); cursor: pointer;
    transition: border-color 140ms var(--ease-spring), color 140ms var(--ease-spring);
  }
  .tour-dismiss-btn:hover { border-color: var(--line); color: var(--text); }
  .guided-tour-steps {
    display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 0.5rem; min-width: 0;
  }
  .tour-step {
    display: flex; align-items: flex-start; gap: 0.5rem; text-align: start; min-width: 0;
    min-height: var(--min-hit-target, 40px); padding: 0.52rem 0.68rem; border-radius: 10px;
    border: 1px solid var(--line-subtle); background: var(--bg-alt); color: var(--text); cursor: pointer;
    transition: border-color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  .tour-step:hover { border-color: var(--line); background: var(--surface-elevated); }
  .tour-step.done { border-color: rgba(74, 222, 128, 0.42); background: color-mix(in srgb, var(--status-ok) 7%, var(--bg-alt)); }
  .tour-check {
    flex-shrink: 0; font: 700 0.74rem/1.35 var(--font-mono); color: var(--muted);
  }
  .tour-step.done .tour-check { color: var(--status-ok); }
  .tour-step-copy { display: grid; gap: 0.14rem; min-width: 0; }
  .tour-step-title { font: 600 0.76rem/1.28 var(--font-sans); color: var(--text); overflow-wrap: break-word; }
  .tour-step-why { font: 500 0.71rem/1.35 var(--font-sans); color: var(--muted); overflow-wrap: break-word; }

  .systems-filter-bar { gap: 0.36rem; }
  .systems-filter-bar .filter-btn { padding: 0.4rem 0.66rem; font-size: 0.74rem; white-space: nowrap; }

  .persona-lens-wrap {
    display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;
    margin: 1.15rem 0 0; padding-top: 0.95rem; border-top: 1px solid var(--line-subtle);
    min-width: 0; max-width: 100%;
  }
  .persona-lens-label {
    font: 600 0.72rem/1 var(--font-mono); text-transform: uppercase; letter-spacing: 0.08em;
    color: var(--muted); white-space: nowrap; flex-shrink: 0;
  }
  .persona-lens-strip {
    display: flex; align-items: center; gap: 0.32rem; flex-wrap: wrap; min-width: 0; max-width: 100%;
  }
  .persona-lens-pill {
    min-height: 40px; padding: 0.32rem 0.64rem; border-radius: 999px; cursor: pointer;
    border: 1px solid var(--line-subtle); background: var(--surface); color: var(--muted);
    font: 600 0.73rem/1 var(--font-mono); white-space: nowrap; flex-shrink: 0;
    transition: border-color 140ms var(--ease-spring), color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  .persona-lens-pill:hover { border-color: var(--line); color: var(--text); }
  .persona-lens-pill.active {
    background: var(--cta-bg); color: var(--cta-text); border-color: transparent;
  }
  [data-layout-mode="mobile-compact"] .persona-lens-wrap {
    flex-direction: column; align-items: flex-start; gap: 0.38rem;
  }
  [data-layout-mode="mobile-compact"] .persona-lens-strip {
    flex-wrap: wrap; width: 100%;
  }

  [data-layout-mode="tablet-split"] .guided-tour-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  [data-layout-mode="mobile-compact"] .guided-tour-steps { grid-template-columns: 1fr; }
  [data-layout-mode="mobile-compact"] .systems-filter-bar .filter-btn { white-space: normal; }
  @container portfolio-main (max-width: 960px) {
    .guided-tour-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @container portfolio-main (max-width: 560px) {
    .guided-tour-steps { grid-template-columns: 1fr; }
  }
  @media (forced-colors: active) {
    .guided-tour-bar, .tour-step, .tour-dismiss-btn { border: 1px solid CanvasText; box-shadow: none; }
    .tour-step.done { border-color: Highlight; }
  }
`;
