/** Styles for the Hero Role-Framing Pill Strip (`button[data-hero-lens]`) in dark & light themes. */
export const PORTFOLIO_PERSONA_LENS_STYLES = `
  .hero-lens-bar {
    margin-bottom: clamp(0.85rem, 1.8vw, 1.25rem);
  }
  .persona-lens-wrap {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.45rem 0.7rem;
    padding-bottom: 0.85rem;
    border-bottom: 1px solid var(--line-subtle);
  }
  .persona-lens-label {
    font: 600 0.7rem/1.2 var(--font-mono);
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--muted);
    white-space: nowrap;
  }
  .persona-lens-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.38rem;
    min-width: 0;
  }
  .persona-lens-pill {
    appearance: none;
    -webkit-appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: var(--min-hit-target, 36px);
    min-width: var(--min-hit-target, 36px);
    padding: 0.32rem 0.72rem;
    border-radius: 999px;
    border: 1px solid var(--line-subtle);
    background: var(--surface);
    color: var(--muted);
    font: 600 0.76rem/1.2 var(--font-sans);
    box-shadow: var(--surface-rim);
    cursor: pointer;
    white-space: nowrap;
    transition: border-color 140ms var(--ease-spring), background 140ms var(--ease-spring), color 140ms var(--ease-spring);
  }
  @media (hover: hover) {
    .persona-lens-pill:hover {
      border-color: var(--line);
      background: var(--surface-elevated);
      color: var(--text);
    }
  }
  .persona-lens-pill.active,
  .persona-lens-pill[aria-selected="true"] {
    background: color-mix(in srgb, var(--accent) 16%, var(--surface));
    border-color: var(--accent);
    color: var(--accent-strong);
  }
  @media (forced-colors: active) {
    .persona-lens-pill {
      border: 1px solid CanvasText;
      box-shadow: none;
    }
    .persona-lens-pill.active,
    .persona-lens-pill[aria-selected="true"] {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
  }
  @media (max-width: 639px) {
    .hero-lens-bar {
      margin-bottom: 0.75rem;
    }
    .persona-lens-wrap {
      flex-direction: column;
      align-items: flex-start;
      gap: 0.35rem;
      padding-bottom: 0.65rem;
    }
    .persona-lens-strip {
      flex-wrap: wrap;
      gap: 0.3rem;
      width: 100%;
      max-width: 100%;
    }
    .persona-lens-pill {
      padding: 0.28rem 0.58rem;
      font-size: 0.72rem;
    }
  }
  @keyframes persona-lens-flash {
    0% { opacity: 0.72; transform: translateY(3px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @media (prefers-reduced-motion: no-preference) {
    .lens-updated {
      animation: persona-lens-flash 260ms var(--ease-spring) both;
    }
  }
`;
