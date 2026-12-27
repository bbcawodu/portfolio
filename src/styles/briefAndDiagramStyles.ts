/** Styles for inline SVG architecture diagrams, 90-second executive walkthrough, and tabular-nums tactility. */
export const PORTFOLIO_BRIEF_AND_DIAGRAM_STYLES = `
  .impact-metric-val, .pkg-ver, .wt-time, .arch-badge, .deliv-scope {
    font-variant-numeric: tabular-nums;
  }
  .btn, .guide-card, .sys-card, .pkg-link-card {
    transition: border-color 180ms var(--ease-spring), background 180ms var(--ease-spring), box-shadow 180ms var(--ease-spring);
  }
  .btn:active { opacity: 0.94; }
  .arch-diagram-card, .walkthrough-shell {
    background: var(--surface);
    border: 1px solid var(--line-subtle);
    border-radius: 16px;
    box-shadow: var(--surface-rim);
    padding: 1.25rem 1.35rem;
    margin: 0 0 1.45rem;
    display: grid;
    gap: 0.95rem;
  }
  .arch-diagram-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 0.75rem;
  }
  .arch-diagram-head h3 { margin: 0.2rem 0 0; font-size: 1.08rem; letter-spacing: -0.015em; }
  .arch-badge {
    font: 600 0.72rem/1.3 var(--font-mono);
    padding: 0.28rem 0.68rem;
    border-radius: 999px;
    background: var(--bg-alt);
    border: 1px solid var(--line);
    color: var(--accent-strong);
    max-width: 100%;
    white-space: normal;
  }
  .arch-svg {
    width: 100%;
    height: auto;
    display: block;
    border-radius: 12px;
    background: var(--diagram-canvas);
    border: 1px solid var(--line-subtle);
  }
  .arch-svg-slot { stroke: var(--diagram-rim); }
  .arch-svg-core-rim { stroke: var(--diagram-rim-strong); }
  .arch-stacked-flow { display: none; gap: 0.55rem; }
  .arch-stack-node {
    background: var(--diagram-node-bg); border: 1px solid var(--line-subtle); border-radius: 12px;
    padding: 0.85rem 0.95rem; display: grid; gap: 0.32rem; min-width: 0;
  }
  .arch-stack-node.tone-rose { border-color: rgba(244, 63, 94, 0.42); }
  .arch-stack-node.tone-gold { border-color: rgba(212, 168, 67, 0.55); }
  .arch-stack-node.tone-cyan { border-color: rgba(56, 189, 248, 0.48); }
  .arch-stack-node.tone-emerald { border-color: rgba(16, 185, 129, 0.48); }
  .arch-stack-kicker { font: 700 0.68rem/1.2 var(--font-mono); letter-spacing: 0.08em; color: var(--accent-strong); }
  .arch-stack-title { font: 700 0.94rem/1.25 var(--font-sans); color: var(--diagram-text); }
  .arch-stack-sub { font: 600 0.84rem/1.25 var(--font-sans); color: var(--diagram-text-sub); }
  .arch-stack-list { margin: 0.15rem 0 0; padding-left: 1.05rem; display: grid; gap: 0.2rem; font-size: 0.8rem; color: var(--diagram-text-muted); }
  .arch-stack-foot { margin-top: 0.2rem; font: 600 0.72rem/1.3 var(--font-mono); color: var(--diagram-emerald); }
  .arch-stack-arrow { text-align: center; font: 700 0.95rem/1 var(--font-mono); color: var(--accent-strong); }
  .wt-tabs { display: flex; flex-wrap: wrap; gap: 0.42rem; }
  .wt-panel {
    display: grid;
    grid-template-columns: 1.15fr 0.95fr;
    gap: 1.25rem;
    align-items: center;
  }
  .wt-panel[hidden] { display: none; }
  .wt-media {
    display: block;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--line-subtle);
    aspect-ratio: 16 / 9;
  }
  .wt-media img { width: 100%; height: 100%; object-fit: cover; object-position: top center; display: block; }
  .wt-copy { display: grid; gap: 0.6rem; }
  .wt-time { font: 600 0.72rem var(--font-mono); text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-strong); }
  .wt-copy h4 { margin: 0; font-size: 1.12rem; line-height: 1.28; }
  .wt-copy p { margin: 0; font-size: 0.89rem; color: var(--muted); line-height: 1.58; }
  .wt-points { margin: 0; padding-left: 1.1rem; display: grid; gap: 0.26rem; font-size: 0.84rem; color: var(--text); }
  @media (max-width: 860px) { .wt-panel { grid-template-columns: 1fr; } }
  @media (prefers-reduced-motion: reduce) {
    .btn, .guide-card, .sys-card, .pkg-link-card { transition: none; }
  }
`;
