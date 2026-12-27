/** Styles for the Role-Perspective Deep Dive Switcher and Shift+D Layout & Device Dogfooding Inspector. */
export const PORTFOLIO_INSPECTOR_AND_PERSPECTIVE_STYLES = `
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
    opacity: 0.48;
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
  .inspector-leaks-ok { color: #4ade80 !important; }
  .inspector-leaks-warn { color: #fbbf24 !important; }
  .inspector-sweep-status {
    font: 600 0.73rem/1.4 var(--font-mono); font-variant-numeric: tabular-nums;
    color: var(--muted); background: var(--bg); border: 1px solid var(--line-subtle);
    border-radius: 9px; padding: 0.5rem 0.65rem;
  }
  .inspector-sweep-status.ok { color: #4ade80; border-color: rgba(74, 222, 128, 0.35); }
  .inspector-sweep-status.warn { color: #fbbf24; border-color: rgba(251, 191, 36, 0.4); }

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
  @media (max-width: 1023px) {
    :root:not([data-nav-chrome]) .inspector-trigger { width: 40px; padding: 0; justify-content: center; }
    :root:not([data-nav-chrome]) .inspector-trigger-label { display: none; }
  }
  @media (forced-colors: active) {
    .perspective-disclosure, .perspective-metric, .inspector-drawer, .inspector-switch, .inspector-chip {
      border: 1px solid CanvasText; box-shadow: none;
    }
    .inspector-switch.active, .inspector-chip.active, .inspector-trigger.active {
      background: Highlight; color: HighlightText; border-color: Highlight;
    }
  }
`;
