/** Deep cinema craft invariants: focus halos, skip-link, typographic rhythm, hit targets, shimmer & a11y. */
export const PORTFOLIO_CRAFT_STYLES = `
  h1, h2, h3, h4 { text-wrap: balance; }
  p, .hero-lead, .section-intro, .deliv-desc, .glossary-plain, .impact-metric-detail, .wt-copy p {
    text-wrap: pretty;
  }

  .impact-metric-val, .pkg-ver, .wt-time, .arch-badge, .deliv-scope,
  .sys-impact, .roi-save, .exp-meta, .facts, .footer-note,
  .jwks-status, .runtime-kv dd, .section-kicker, .filter-btn, .glossary-chip {
    font-variant-numeric: tabular-nums;
  }

  .hero-grid > *, .guide-card, .sys-card, .tool-card, .roi-row > *,
  .deliv-card, .ba-box, .prior-card, .pkg-link-card, .wt-panel > *,
  .wt-copy, .jwks-copy, .glossary-card, .skill-group, .header-row > *,
  .page-footer-row > *, .runtime-kv div > *, .arch-diagram-card,
  .arch-diagram-head > *, .walkthrough-shell, .mobile-bottom-bar > * {
    min-width: 0;
  }
  .arch-diagram-card, .sys-card, .deliv-card, .tool-card, .pkg-link-card, .roi-row, .jwks-bar {
    overflow-wrap: break-word;
  }

  a, button, summary, [role="tab"] { touch-action: manipulation; }

  :focus:not(:focus-visible) { outline: none; }
  :focus-visible {
    outline: 2px solid var(--focus-ring-outer);
    outline-offset: 2px;
    box-shadow: 0 0 0 2px var(--focus-ring-inner), 0 0 0 4px var(--focus-ring-outer);
  }
  main#main:focus { outline: none; box-shadow: none; }

  .skip-link {
    position: fixed;
    top: 10px;
    left: 12px;
    z-index: var(--z-toast);
    padding: 0.65rem 1.05rem;
    min-height: 40px;
    display: inline-flex;
    align-items: center;
    border-radius: 9px;
    background: var(--cta-bg);
    color: var(--cta-text);
    font: 600 0.84rem/1 var(--font-sans);
    text-decoration: none;
    transform: translateY(-160%);
    transition: transform 180ms var(--ease-spring);
  }
  .skip-link:focus-visible { transform: translateY(0); color: var(--cta-text); }

  * {
    scrollbar-width: thin;
    scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
  }
  ::-webkit-scrollbar { width: 8px; height: 8px; }
  ::-webkit-scrollbar-track { background: var(--scrollbar-track); }
  ::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb);
    border-radius: 999px;
    border: 2px solid transparent;
    background-clip: content-box;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-thumb-hover);
    background-clip: content-box;
  }

  @keyframes sbc-shimmer {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(100%); }
  }
  .sys-preview, .wt-media {
    position: relative;
    isolation: isolate;
    background: var(--shimmer-base);
    box-shadow: var(--surface-rim);
  }
  .sys-preview::before, .wt-media::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: var(--z-base);
    pointer-events: none;
    background: linear-gradient(90deg, transparent, var(--shimmer-highlight), transparent);
    animation: sbc-shimmer 1.8s var(--ease-spring) infinite;
    opacity: 0;
    transition: opacity 200ms var(--ease-spring);
  }
  .sys-preview.media-loading::before, .wt-media.media-loading::before { opacity: 1; }
  .sys-preview img, .wt-media img { position: relative; z-index: 1; }
  .media-fallback {
    display: grid;
    place-items: center;
    padding: 1rem;
    text-align: center;
    color: var(--muted);
    font: 500 0.8rem/1.45 var(--font-mono);
  }
  .media-fallback img { display: none; }
  .media-fallback-label { position: relative; z-index: 1; }

  .glossary-heading-inline {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    vertical-align: middle;
  }
  .glossary-panel[open] .glossary-grid { overscroll-behavior: contain; }

  @media (prefers-reduced-motion: reduce) {
    html { scroll-behavior: auto; }
    .js .reveal, .js .reveal.in { opacity: 1; transform: none; transition: none; animation: none; }
    .skip-link, .btn, .guide-card, .sys-card, .pkg-link-card, .sys-preview img, .icon-btn, .header-nav a {
      transition: none;
    }
    .sys-preview::before, .wt-media::before { animation: none; opacity: 0; }
    @media (hover: hover) {
      .guide-card:hover, .sys-card:hover, .pkg-link-card:hover, .btn:hover, .sys-preview:hover img {
        transform: none;
      }
    }
  }

  @media (forced-colors: active) {
    * { forced-color-adjust: auto; }
    .site-header, .guide-card, .sys-card, .tool-card, .roi-row, .deliv-card,
    .prior-card, .pkg-link-card, .impact-panel, .arch-diagram-card,
    .walkthrough-shell, .jwks-bar, .glossary-panel, .provenance-drawer,
    .mobile-drawer, .icon-btn, .btn, .filter-btn {
      border: 1px solid CanvasText;
      box-shadow: none;
    }
    .btn.primary, .filter-btn.active, .header-nav a.active, .skip-link {
      background: Highlight;
      color: HighlightText;
      border-color: Highlight;
    }
    :focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
      box-shadow: none;
    }
  }
`;
