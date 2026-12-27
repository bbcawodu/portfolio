/** Styles for the Shift+D Layout & Device Dogfooding Inspector drawer and controls. */
export const PORTFOLIO_INSPECTOR_STYLES = `
  .inspector-trigger {
    width: auto; padding: 0 0.68rem; display: inline-flex; align-items: center; gap: 0.42rem;
    font: 600 0.76rem/1 var(--font-mono); white-space: nowrap;
  }
  .inspector-trigger.active {
    background: var(--cta-bg); color: var(--cta-text); border-color: transparent; box-shadow: none;
  }
  [data-nav-chrome="top-bar-drawer"] .inspector-trigger,
  [data-nav-chrome="bottom-bar"] .inspector-trigger { width: 40px; padding: 0; justify-content: center; }
  [data-nav-chrome="top-bar-drawer"] .inspector-trigger-label,
  [data-nav-chrome="bottom-bar"] .inspector-trigger-label { display: none; }

  .inspector-drawer[hidden] { display: none; }
  .inspector-drawer {
    position: fixed; inset-inline-end: 16px; bottom: 16px; z-index: var(--z-modal);
    width: min(420px, calc(100vw - 24px)); max-height: min(86vh, 720px); overflow-y: auto;
    overscroll-behavior: contain; padding: 1.05rem 1.1rem; border-radius: 16px;
    background: var(--surface-elevated); border: 1px solid var(--line);
    box-shadow: var(--surface-rim-strong), var(--shadow);
    display: grid; gap: 0.85rem;
  }
  .inspector-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 0.65rem; }
  .inspector-title { margin: 0.15rem 0 0; font: 650 1rem/1.25 var(--font-sans); color: var(--text); }
  .inspector-section {
    display: grid; gap: 0.5rem; padding-top: 0.72rem; border-top: 1px solid var(--line-subtle); min-width: 0;
  }
  .inspector-row { display: flex; justify-content: space-between; align-items: center; gap: 0.65rem; flex-wrap: wrap; }
  .inspector-label {
    display: block; font: 700 0.72rem/1.2 var(--font-mono); letter-spacing: 0.08em;
    text-transform: uppercase; color: var(--accent-strong);
  }
  .inspector-hint { margin: 0.2rem 0 0; font-size: 0.76rem; color: var(--muted); line-height: 1.4; }
  .inspector-strict-reason {
    margin: 0.2rem 0 0;
    padding: 0.48rem 0.65rem;
    border-radius: 9px;
    border: 1px solid var(--line-subtle);
    background: var(--bg);
    font: 500 0.74rem/1.42 var(--font-sans);
    color: var(--muted);
  }
  .inspector-strict-reason[hidden] {
    display: none;
  }
  .inspector-drawer [disabled],
  .inspector-drawer [aria-disabled="true"] {
    opacity: 0.68;
    cursor: not-allowed;
    pointer-events: none;
  }
  .inspector-switch {
    min-height: 40px; padding: 0.4rem 0.78rem; border-radius: 9px; cursor: pointer;
    border: 1px solid var(--line); background: var(--surface); color: var(--muted);
    font: 700 0.75rem/1 var(--font-mono);
  }
  .inspector-switch.active { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; }
  .inspector-presets { display: flex; flex-wrap: wrap; gap: 0.36rem; }
  .inspector-chip {
    min-height: 40px; padding: 0.35rem 0.62rem; border-radius: 8px; cursor: pointer;
    border: 1px solid var(--line-subtle); background: var(--surface); color: var(--muted);
    font: 600 0.72rem/1.2 var(--font-mono); font-variant-numeric: tabular-nums;
  }
  .inspector-chip.active { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; }
  .inspector-dims-row { display: grid; grid-template-columns: 1fr 1fr auto; gap: 0.5rem; align-items: end; }
  .inspector-field { display: grid; gap: 0.22rem; font: 600 0.7rem var(--font-mono); color: var(--muted); }
  .inspector-field input {
    width: 100%; min-width: 0; min-height: 40px; padding: 0.42rem 0.55rem; border-radius: 8px;
    border: 1px solid var(--line); background: var(--bg); color: var(--text);
    font: 600 0.8rem var(--font-mono); font-variant-numeric: tabular-nums;
  }
  .inspector-rotate-btn, .inspector-sweep-btn { padding: 0.45rem 0.78rem; font-size: 0.76rem; }
  .inspector-scale-wrap { display: grid; gap: 0.3rem; }
  .inspector-scale-head {
    display: flex; justify-content: space-between; gap: 0.5rem;
    font: 600 0.72rem var(--font-mono); font-variant-numeric: tabular-nums; color: var(--muted);
  }
  .inspector-range {
    width: 100%; accent-color: var(--accent); cursor: pointer;
    min-height: 40px; touch-action: pan-y;
  }
  .inspector-ticks {
    display: flex; justify-content: space-between; font: 600 0.68rem var(--font-mono);
    font-variant-numeric: tabular-nums; color: var(--muted);
  }
  .inspector-readout {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.4rem; margin: 0;
  }
  .inspector-readout div {
    background: var(--bg); border: 1px solid var(--line-subtle); border-radius: 9px;
    padding: 0.45rem 0.6rem; display: grid; gap: 0.12rem; min-width: 0;
  }
  .inspector-readout dt { font: 600 0.66rem var(--font-mono); color: var(--muted); }
  .inspector-readout dd {
    margin: 0; font: 700 0.78rem var(--font-mono); font-variant-numeric: tabular-nums; color: var(--text);
    overflow-wrap: break-word;
  }
  .inspector-leaks-ok { color: var(--status-ok) !important; }
  .inspector-leaks-warn { color: var(--status-warn) !important; }
  .inspector-sweep-status {
    font: 600 0.73rem/1.4 var(--font-mono); font-variant-numeric: tabular-nums;
    color: var(--muted); background: var(--bg); border: 1px solid var(--line-subtle);
    border-radius: 9px; padding: 0.5rem 0.65rem;
  }
  .inspector-sweep-status.ok { color: var(--status-ok); border-color: rgba(74, 222, 128, 0.35); }
  .inspector-sweep-status.warn { color: var(--status-warn); border-color: rgba(251, 191, 36, 0.4); }

  @media (max-width: 1023px) {
    :root:not([data-nav-chrome]) .inspector-trigger { width: 40px; padding: 0; justify-content: center; }
    :root:not([data-nav-chrome]) .inspector-trigger-label { display: none; }
  }
  @media (forced-colors: active) {
    .inspector-drawer, .inspector-switch, .inspector-chip {
      border: 1px solid CanvasText; box-shadow: none;
    }
    .inspector-switch.active, .inspector-chip.active, .inspector-trigger.active {
      background: Highlight; color: HighlightText; border-color: Highlight;
    }
  }
`;
