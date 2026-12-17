/** Responsive editorial layout styles aligned with RFC-001 §10.8 cinema craft. */
export const PORTFOLIO_LAYOUT_STYLES = `
  .wrap { width: min(1120px, 100% - 40px); margin-inline: auto; }
  .site-header {
    position: sticky; top: 0; z-index: 60;
    border-bottom: 1px solid var(--line-subtle);
    background: color-mix(in srgb, var(--bg) 82%, transparent);
    backdrop-filter: blur(18px);
  }
  .header-row { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 1rem; }
  .brand-link {
    display: inline-flex; align-items: center; gap: 0.65rem;
    text-decoration: none; color: var(--text);
    font: 600 0.84rem/1 var(--font-sans); letter-spacing: 0.04em;
  }
  .brand-mark {
    width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center;
    background: var(--surface-elevated); border: 1px solid var(--line);
    color: var(--accent-strong); font: 700 0.86rem var(--font-display);
  }
  .header-nav { display: flex; align-items: center; gap: 0.35rem; }
  .header-nav a {
    text-decoration: none; color: var(--muted);
    font: 500 0.84rem/1 var(--font-sans);
    padding: 0.48rem 0.8rem; border-radius: 8px;
    transition: color 140ms ease, background 140ms ease;
  }
  .header-nav a:hover { color: var(--text); background: color-mix(in srgb, var(--text) 5%, transparent); }
  .header-nav a.active {
    color: var(--text); background: color-mix(in srgb, var(--text) 10%, transparent); font-weight: 600;
  }
  .guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 1.05rem; margin-top: 1.25rem; }
  .guide-card {
    display: grid; gap: 0.45rem; text-decoration: none; color: var(--text);
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px; padding: 1.25rem;
    transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), border-color 150ms ease;
  }
  @media (hover: hover) { .guide-card:hover { transform: translateY(-2px); border-color: var(--line); } }
  .guide-card h3 { margin: 0; font-size: 1.05rem; font-weight: 650; }
  .guide-card p { margin: 0; font-size: 0.88rem; color: var(--muted); }
  .page-footer { border-top: 1px solid var(--line-subtle); background: var(--bg-alt); padding: 2rem 0 2.75rem; }
  .page-footer-stack { display: grid; gap: 1.25rem; }
  .page-footer-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  .contact-strip {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.9rem;
    padding-top: 1.15rem; border-top: 1px solid var(--line-subtle); font-size: 0.88rem; color: var(--muted);
  }
  .contact-strip strong { color: var(--text); }
  .header-actions { display: flex; align-items: center; gap: 0.55rem; }
  .icon-btn {
    display: inline-grid; place-items: center; width: 36px; height: 36px; border-radius: 9px;
    border: 1px solid var(--line-subtle); background: var(--surface); color: var(--text);
    cursor: pointer; transition: border-color 140ms ease, background 140ms ease;
  }
  .icon-btn:hover, .icon-btn:focus-visible { border-color: var(--line); background: var(--surface-elevated); outline: none; }
  .mobile-toggle { display: none; }

  .hero {
    position: relative; overflow: hidden; padding: clamp(56px, 7.5vw, 96px) 0 clamp(52px, 6.5vw, 80px);
    background: var(--hero-wash), var(--bg);
    border-bottom: 1px solid var(--line-subtle);
  }
  .hero-grid { display: grid; grid-template-columns: 1.2fr 0.95fr; gap: clamp(28px, 5vw, 56px); align-items: center; }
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
    display: inline-flex; align-items: center; gap: 0.45rem; text-decoration: none;
    padding: 0.68rem 1.18rem; border-radius: 9px; border: 1px solid var(--line-subtle);
    background: var(--surface); color: var(--text); font: 600 0.86rem/1 var(--font-sans);
    cursor: pointer; transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), border-color 140ms ease, background 140ms ease;
  }
  @media (hover: hover) { .btn:hover { transform: translateY(-1px); border-color: var(--line); background: var(--surface-elevated); color: var(--text); } }
  .btn.primary { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; font-weight: 650; }
  .btn.primary:hover { opacity: 0.92; color: var(--cta-text); background: var(--cta-bg); }

  .impact-panel {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 16px;
    padding: 1.35rem; box-shadow: var(--shadow); display: grid; gap: 0.85rem;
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
    padding: 0.75rem 1rem; font-size: 0.82rem;
  }
  .provenance-summary {
    list-style: none; cursor: pointer; display: flex; justify-content: space-between; align-items: center; gap: 0.75rem;
    font: 600 0.76rem/1.3 var(--font-mono); color: var(--muted);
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

  .section { padding: clamp(48px, 6.5vw, 82px) 0; border-bottom: 1px solid var(--line-subtle); }
  .section.alt { background: var(--bg-alt); }
  .section-kicker { font: 600 0.72rem var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent-strong); margin-bottom: 0.45rem; }
  .section h2 { font-family: var(--font-display); font-size: clamp(2rem, 3.5vw, 2.8rem); font-weight: 600; margin: 0 0 0.65rem; line-height: 1.1; }
  .section-intro { margin: 0 0 1.75rem; color: var(--muted); max-width: 720px; }

  .filter-bar { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 1.45rem; }
  .filter-btn {
    padding: 0.44rem 0.88rem; border-radius: 8px; border: 1px solid var(--line-subtle);
    background: var(--surface); color: var(--muted); font: 600 0.78rem var(--font-mono); cursor: pointer;
  }
  .filter-btn.active { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; }

  .systems-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(310px, 100%), 1fr)); gap: 1.25rem; }
  .sys-card {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px;
    padding: 1.3rem; display: flex; flex-direction: column; gap: 0.65rem;
    transition: border-color 160ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  @media (hover: hover) { .sys-card:hover { border-color: var(--line); transform: translateY(-2px); } }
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
  .tool-card { background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px; padding: 1.15rem; display: flex; flex-direction: column; gap: 0.5rem; }
  .tool-pkg { font: 600 0.82rem var(--font-mono); color: var(--text); word-break: break-word; }
  .tool-card-role { margin: 0; font-size: 0.85rem; color: var(--muted); line-height: 1.5; }
  .roi-grid { display: grid; gap: 0.85rem; }
  .roi-row {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px;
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
  .footer-note { margin-top: 0.25rem; font: 500 0.8rem var(--font-mono); color: var(--muted); }

  .mobile-drawer-backdrop { display: none; position: fixed; inset: 0; z-index: 80; background: rgba(4, 5, 10, 0.72); backdrop-filter: blur(4px); overscroll-behavior: contain; }
  .mobile-drawer {
    display: none; position: fixed; inset-block: 0; inset-inline-end: 0; z-index: 81;
    width: min(290px, 84vw); overflow-y: auto; overscroll-behavior: contain; background: var(--surface); border-inline-start: 1px solid var(--line-subtle);
    padding: 1.25rem; flex-direction: column; gap: 0.85rem;
  }
  .mobile-drawer.open { display: flex; }
  .mobile-drawer-backdrop.open { display: block; }
  .mobile-drawer a { text-decoration: none; color: var(--text); font: 500 0.94rem var(--font-sans); padding: 0.55rem 0; border-bottom: 1px solid var(--line-subtle); }

  @media (max-width: 860px) {
    .hero-grid { grid-template-columns: 1fr; }
    .roi-row { grid-template-columns: 1fr; }
  }
  @media (max-width: 720px) {
    .header-nav { display: none; }
    .mobile-toggle { display: inline-grid; }
  }
`;
