/** Responsive editorial page body, hero, cards, filters, tooling, and skills layout styles. */
export const PORTFOLIO_LAYOUT_STYLES = `
  main#main { container-type: inline-size; container-name: portfolio-main; }
  .guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 1.05rem; margin-top: 1.25rem; }
  .guide-card {
    display: grid; gap: 0.45rem; text-decoration: none; color: var(--text);
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px; padding: 1.25rem;
    box-shadow: var(--surface-rim);
    transition: border-color 150ms var(--ease-spring), box-shadow 150ms var(--ease-spring);
  }
  @media (hover: hover) { .guide-card:hover { border-color: var(--line); box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18), var(--surface-rim); } }
  .guide-card h3 { margin: 0; font-size: 1.05rem; font-weight: 650; }
  .guide-card p { margin: 0; font-size: 0.88rem; color: var(--muted); }

  .hero {
    position: relative;
    overflow-x: clip;
    overflow-y: visible;
    padding: clamp(20px, 2.4vw, 28px) 0 clamp(44px, 5.5vw, 68px);
    background: var(--hero-wash), var(--bg);
    border-bottom: 1px solid var(--line-subtle);
  }
  .hero-grid { display: grid; grid-template-columns: 1.2fr 0.95fr; gap: clamp(28px, 5vw, 56px); align-items: start; }
  .kicker {
    display: inline-flex; align-items: center; gap: 0.55rem; margin-bottom: 1rem;
    font: 600 0.74rem/1.3 var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase;
    color: var(--accent-strong);
  }
  .kicker-dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
  h1 {
    margin: 0 0 1.05rem; font-family: var(--font-display);
    font-size: clamp(2.65rem, 5.4vw, 4.45rem); font-weight: 600; line-height: 1.03; letter-spacing: -0.02em;
  }
  .hero-lead { margin: 0 0 1.25rem; font-size: clamp(1rem, 1.4vw, 1.12rem); color: var(--muted); max-width: 590px; }
  .facts { display: flex; flex-wrap: wrap; gap: 0.4rem 0.95rem; padding: 0; margin: 0 0 1.65rem; list-style: none; font-size: 0.86rem; color: var(--muted); }
  .facts li::before { content: '· '; color: var(--accent); font-weight: 700; }
  .cta-row { display: flex; flex-wrap: wrap; gap: 0.65rem; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 0.45rem;
    min-height: var(--min-hit-target, 40px); max-width: 100%; text-decoration: none; text-align: center;
    padding: 0.65rem 1.05rem; border-radius: 9px; border: 1px solid var(--line-subtle);
    background: var(--surface); color: var(--text); font: 600 0.85rem/1.25 var(--font-sans);
    box-shadow: var(--surface-rim);
    cursor: pointer; transition: border-color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  @media (hover: hover) { .btn:hover { border-color: var(--line); background: var(--surface-elevated); color: var(--text); } }
  .btn.primary { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; font-weight: 650; }
  .btn.primary:hover { opacity: 0.92; color: var(--cta-text); background: var(--cta-bg); }

  .impact-panel {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 16px;
    padding: 1.35rem; box-shadow: var(--surface-rim-strong), var(--shadow); display: grid; gap: 0.85rem;
  }
  .impact-panel-head {
    display: flex; justify-content: space-between; align-items: center; gap: 0.5rem;
    font: 600 0.72rem/1 var(--font-mono); letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted);
    padding-bottom: 0.65rem; border-bottom: 1px solid var(--line-subtle);
  }
  .impact-metric-row { display: grid; gap: 0.18rem; padding-bottom: 0.68rem; border-bottom: 1px solid var(--line-subtle); }
  .impact-metric-row:last-of-type { border-bottom: none; padding-bottom: 0; }
  .impact-metric-val { font: 700 0.98rem/1.25 var(--font-sans); color: var(--text); }
  .impact-metric-label { font: 600 0.7rem/1.2 var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent-strong); }
  .impact-metric-detail { font-size: 0.82rem; color: var(--muted); line-height: 1.45; }
  .impact-footnote { font: 500 0.72rem/1.4 var(--font-mono); color: var(--muted); padding-top: 0.55rem; border-top: 1px solid var(--line-subtle); }

  .provenance-drawer {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px;
    box-shadow: var(--surface-rim); padding: 0.55rem 1rem; font-size: 0.82rem;
  }
  .provenance-summary {
    list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 0.75rem;
    min-height: 40px; font: 600 0.76rem/1.3 var(--font-mono); color: var(--muted);
  }
  .provenance-summary::-webkit-details-marker { display: none; }
  .provenance-summary strong { color: var(--text); }
  .runtime-kv { display: grid; gap: 0.45rem; margin-top: 0.75rem; padding-top: 0.65rem; border-top: 1px solid var(--line-subtle); font: 500 0.78rem/1.45 var(--font-mono); }
  .runtime-kv div { display: flex; justify-content: space-between; gap: 0.75rem; }
  .runtime-kv dt { color: var(--muted); }
  .runtime-kv dd { margin: 0; color: var(--text); text-align: end; }

  .marquee-band { padding: 1.35rem 0; background: var(--bg-alt); border-bottom: 1px solid var(--line-subtle); }
  .marquee-label { font: 600 0.7rem var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.65rem; }
  .org-strip { display: flex; flex-wrap: wrap; gap: 0.5rem 1.35rem; align-items: center; }
  .org-chip { font: 500 0.88rem var(--font-sans); color: var(--muted); }

  .section {
    padding: clamp(32px, 4.5vw, 56px) 0;
    border-bottom: 1px solid var(--line-subtle);
  }
  main#main > .section:first-of-type {
    padding-top: clamp(20px, 2.4vw, 28px);
  }
  .section.alt { background: var(--bg-alt); }
  .section-kicker { font: 600 0.72rem var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent-strong); margin-bottom: 0.45rem; }
  .section h2 { font-family: var(--font-display); font-size: clamp(2rem, 3.5vw, 2.8rem); font-weight: 600; margin: 0 0 0.65rem; line-height: 1.1; }
  .section-intro { margin: 0 0 1.75rem; color: var(--muted); max-width: 720px; }

  .filter-bar { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 1.45rem; }
  .filter-btn {
    display: inline-flex; align-items: center; min-height: var(--min-hit-target, 40px); max-width: 100%;
    padding: 0.44rem 0.88rem; border-radius: 8px; border: 1px solid var(--line-subtle);
    background: var(--surface); color: var(--muted); font: 600 0.78rem/1.2 var(--font-mono); cursor: pointer;
    box-shadow: var(--surface-rim); text-align: start;
    transition: transform 150ms var(--ease-spring), border-color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  .filter-btn.active { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; box-shadow: none; }

  .systems-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(310px, 100%), 1fr)); gap: 1.25rem; }
  .sys-card {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px;
    box-shadow: var(--surface-rim); padding: 1.3rem; display: flex; flex-direction: column; gap: 0.65rem;
    transition: border-color 160ms var(--ease-spring), box-shadow 160ms var(--ease-spring);
  }
  @media (hover: hover) { .sys-card:hover { border-color: var(--line); box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18), var(--surface-rim); } }
  .sys-card[hidden] { display: none; }
  .sys-tag { font: 600 0.7rem var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent-strong); }
  .sys-card h3 { margin: 0; font-size: 1.14rem; font-weight: 650; line-height: 1.28; }
  .sys-impact { font: 600 0.82rem var(--font-mono); color: var(--accent-cyan); }
  .sys-card p { margin: 0; font-size: 0.9rem; color: var(--muted); }
  .sys-proof { font-size: 0.8rem; color: var(--text); padding-top: 0.45rem; border-top: 1px solid var(--line-subtle); }
  .chip-row { display: flex; flex-wrap: wrap; gap: 0.38rem; margin-top: auto; padding-top: 0.35rem; }
  .chip { font: 500 0.72rem var(--font-mono); padding: 0.22rem 0.52rem; border-radius: 6px; background: var(--bg-alt); border: 1px solid var(--line-subtle); color: var(--muted); }
  .card-links { display: flex; flex-wrap: wrap; gap: 0.85rem; margin-top: 0.35rem; font: 600 0.84rem var(--font-sans); }

  .tooling-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 1rem; margin-bottom: 1.75rem; }
  .tool-card { background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px; box-shadow: var(--surface-rim); padding: 1.15rem; display: flex; flex-direction: column; gap: 0.5rem; }
  .tool-pkg { font: 600 0.82rem var(--font-mono); color: var(--text); word-break: break-word; }
  .tool-card-role { margin: 0; font-size: 0.85rem; color: var(--muted); line-height: 1.5; }
  .roi-grid { display: grid; gap: 0.85rem; }
  .roi-row {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px; box-shadow: var(--surface-rim);
    padding: 1rem 1.15rem; display: grid; grid-template-columns: 1.55fr 1fr 1fr 1fr; gap: 0.9rem; align-items: start;
  }
  .roi-row strong { display: block; font-size: 0.92rem; margin-bottom: 0.35rem; }
  .roi-label { display: block; font: 600 0.68rem var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.2rem; }
  .roi-save { color: var(--accent-strong); font-weight: 700; font-size: 0.88rem; }

  .exp-list { display: grid; gap: 1.5rem; }
  .exp-item { padding-inline-start: 1.35rem; border-inline-start: 2px solid var(--accent); }
  .exp-meta { font: 600 0.76rem var(--font-mono); color: var(--accent-strong); text-transform: uppercase; letter-spacing: 0.08em; }
  .exp-item h3 { margin: 0.25rem 0; font-size: 1.18rem; }

  .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1.4rem; }
  .skill-group h3 { display: flex; align-items: center; gap: 0.5rem; font: 700 0.78rem var(--font-mono); text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-strong); margin: 0 0 0.6rem; }
  .skill-group ul { margin: 0; padding: 0; list-style: none; font-size: 0.92rem; color: var(--muted); line-height: 1.85; }
  .skill-group li { display: inline; }
  .skill-group li.core { font-weight: 700; color: var(--text); }
  .skill-group li:not(:last-child)::after { content: ' · '; color: var(--accent); opacity: 0.6; }

  .contact-section { text-align: center; background: var(--hero-wash), var(--bg); }
  .contact-section .cta-row { justify-content: center; margin-top: 1.2rem; }

  @media (max-width: 860px) {
    .hero-grid { grid-template-columns: 1fr; }
    .roi-row { grid-template-columns: 1fr; }
  }
`;
