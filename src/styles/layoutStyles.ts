/** Responsive editorial layout styles blending studio cinema polish with crisp scannability. */
export const PORTFOLIO_LAYOUT_STYLES = `
  .wrap { width: min(1100px, 100% - 36px); margin-inline: auto; }
  .site-header {
    position: sticky; top: 0; z-index: 60;
    border-bottom: 1px solid var(--line-subtle);
    background: color-mix(in srgb, var(--bg) 82%, transparent);
    backdrop-filter: blur(14px);
  }
  .header-row { display: flex; align-items: center; justify-content: space-between; height: 66px; gap: 1rem; }
  .brand-link {
    display: inline-flex; align-items: center; gap: 0.65rem;
    text-decoration: none; color: var(--text);
    font: 600 0.82rem/1 var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase;
  }
  .brand-mark {
    width: 30px; height: 30px; border-radius: 9px; display: grid; place-items: center;
    background: linear-gradient(135deg, var(--accent), var(--accent-secondary));
    color: #110b04; font: 700 0.9rem var(--font-display);
  }
  .header-nav { display: flex; align-items: center; gap: 1.5rem; }
  .header-nav a {
    text-decoration: none; color: var(--muted);
    font: 600 0.76rem/1 var(--font-mono); letter-spacing: 0.14em; text-transform: uppercase;
    padding: 0.38rem 0.62rem; border-radius: 999px; transition: color 140ms ease, background 140ms ease;
  }
  .header-nav a:hover { color: var(--accent-strong); }
  .header-nav a.active {
    color: #140c05; background: linear-gradient(115deg, var(--accent), var(--accent-secondary)); font-weight: 700;
  }
  .guide-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; margin-top: 1.25rem; }
  .guide-card {
    display: grid; gap: 0.45rem; text-decoration: none; color: var(--text);
    background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 1.2rem;
    transition: transform 150ms ease, border-color 150ms ease;
  }
  .guide-card:hover { transform: translateY(-2px); border-color: var(--accent); }
  .guide-card h3 { margin: 0; font-size: 1.08rem; }
  .guide-card p { margin: 0; font-size: 0.88rem; color: var(--muted); }
  .page-footer { border-top: 1px solid var(--line-subtle); background: var(--bg-alt); padding: 1.8rem 0 2.6rem; }
  .page-footer-stack { display: grid; gap: 1.25rem; }
  .page-footer-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  .contact-strip {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.9rem;
    padding-top: 1.15rem; border-top: 1px dashed var(--line-subtle); font-size: 0.88rem; color: var(--muted);
  }
  .contact-strip strong { color: var(--text); }
  .header-actions { display: flex; align-items: center; gap: 0.6rem; }
  .icon-btn {
    display: inline-grid; place-items: center; width: 40px; height: 40px; border-radius: 50%;
    border: 1px solid var(--line); background: var(--surface); color: var(--accent-strong);
    cursor: pointer; font-size: 1rem; transition: border-color 140ms ease, transform 140ms ease;
  }
  .icon-btn:hover, .icon-btn:focus-visible { border-color: var(--accent); transform: translateY(-1px); outline: none; }
  .mobile-toggle { display: none; }

  .hero {
    position: relative; overflow: hidden; padding: clamp(56px, 8vw, 108px) 0 clamp(48px, 7vw, 84px);
    background: var(--hero-wash), var(--bg);
    border-bottom: 1px solid var(--line-subtle);
  }
  .hero-grid { display: grid; grid-template-columns: 1.35fr 0.85fr; gap: clamp(28px, 5vw, 56px); align-items: center; }
  .kicker {
    display: inline-flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem;
    font: 600 0.76rem/1.3 var(--font-mono); letter-spacing: 0.16em; text-transform: uppercase;
    color: var(--accent-strong);
  }
  .kicker-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); box-shadow: 0 0 12px var(--accent); }
  h1 {
    margin: 0 0 1.05rem; font-family: var(--font-display);
    font-size: clamp(2.65rem, 5.8vw, 4.65rem); font-weight: 600; line-height: 1.03; letter-spacing: -0.02em;
  }
  .hero-lead { margin: 0 0 1.25rem; font-size: clamp(1.02rem, 1.5vw, 1.16rem); color: var(--muted); max-width: 620px; }
  .facts { display: flex; flex-wrap: wrap; gap: 0.4rem 0.9rem; padding: 0; margin: 0 0 1.65rem; list-style: none; font-size: 0.88rem; color: var(--muted); }
  .facts li::before { content: '◆ '; color: var(--accent); font-size: 0.68rem; }
  .cta-row { display: flex; flex-wrap: wrap; gap: 0.7rem; }
  .btn {
    display: inline-flex; align-items: center; gap: 0.45rem; text-decoration: none;
    padding: 0.7rem 1.22rem; border-radius: 999px; border: 1px solid var(--line);
    background: var(--surface); color: var(--text); font: 600 0.88rem/1 var(--font-sans);
    cursor: pointer; transition: transform 150ms ease, border-color 150ms ease, box-shadow 150ms ease;
  }
  .btn:hover { transform: translateY(-1px); border-color: var(--accent); color: var(--accent-strong); }
  .btn.primary {
    background: linear-gradient(115deg, var(--accent), var(--accent-secondary));
    color: #140c05; border-color: transparent; font-weight: 700;
  }

  .runtime-card {
    background: var(--surface); border: 1px solid var(--line); border-radius: 20px;
    padding: 1.35rem; box-shadow: var(--shadow); display: flex; flex-direction: column; gap: 0.85rem;
  }
  .runtime-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .runtime-badge {
    font: 600 0.72rem/1 var(--font-mono); letter-spacing: 0.1em; text-transform: uppercase;
    color: var(--accent-cyan); padding: 0.3rem 0.65rem; border-radius: 999px;
    border: 1px solid color-mix(in srgb, var(--accent-cyan) 40%, transparent);
    background: color-mix(in srgb, var(--accent-cyan) 10%, transparent);
  }
  .runtime-kv { display: grid; gap: 0.48rem; font: 500 0.79rem/1.45 var(--font-mono); }
  .runtime-kv div { display: flex; justify-content: space-between; gap: 0.75rem; border-bottom: 1px dashed var(--line-subtle); padding-bottom: 0.38rem; }
  .runtime-kv dt { color: var(--muted); }
  .runtime-kv dd { margin: 0; color: var(--text); text-align: end; word-break: break-all; }
  .status-pill {
    display: inline-flex; align-items: center; gap: 0.45rem; align-self: flex-start;
    padding: 0.36rem 0.75rem; border-radius: 999px; border: 1px solid var(--line);
    background: var(--bg-alt); color: var(--accent-strong); font: 600 0.76rem var(--font-mono); cursor: pointer;
  }

  .marquee-band { padding: 1.4rem 0; background: var(--bg-alt); border-bottom: 1px solid var(--line-subtle); }
  .marquee-label { font: 600 0.72rem var(--font-mono); letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.7rem; }
  .org-strip { display: flex; flex-wrap: wrap; gap: 0.55rem 1.25rem; align-items: center; }
  .org-chip { font: 600 0.9rem var(--font-sans); color: var(--muted); opacity: 0.88; }

  .section { padding: clamp(52px, 7vw, 88px) 0; border-bottom: 1px solid var(--line-subtle); }
  .section.alt { background: var(--bg-alt); }
  .section-kicker { font: 600 0.74rem var(--font-mono); letter-spacing: 0.16em; text-transform: uppercase; color: var(--accent-strong); margin-bottom: 0.45rem; }
  .section h2 { font-family: var(--font-display); font-size: clamp(2rem, 3.6vw, 2.9rem); font-weight: 600; margin: 0 0 0.65rem; line-height: 1.1; }
  .section-intro { margin: 0 0 1.85rem; color: var(--muted); max-width: 720px; }

  .filter-bar { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem; }
  .filter-btn {
    padding: 0.45rem 0.92rem; border-radius: 999px; border: 1px solid var(--line);
    background: var(--surface); color: var(--muted); font: 600 0.8rem var(--font-mono); cursor: pointer;
  }
  .filter-btn.active { background: var(--accent); color: var(--on-accent); border-color: transparent; }

  .systems-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(310px, 1fr)); gap: 1.15rem; }
  .sys-card {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 18px;
    padding: 1.35rem; display: flex; flex-direction: column; gap: 0.65rem;
    transition: border-color 160ms ease, transform 160ms ease;
  }
  .sys-card:hover { border-color: var(--accent); transform: translateY(-2px); }
  .sys-card[hidden] { display: none; }
  .sys-tag { font: 600 0.72rem var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--accent-strong); }
  .sys-card h3 { margin: 0; font-size: 1.18rem; font-weight: 700; line-height: 1.25; }
  .sys-impact { font: 600 0.84rem var(--font-mono); color: var(--accent-cyan); }
  .sys-card p { margin: 0; font-size: 0.92rem; color: var(--muted); }
  .sys-proof { font-size: 0.82rem; color: var(--text); padding-top: 0.35rem; border-top: 1px dashed var(--line-subtle); }
  .chip-row { display: flex; flex-wrap: wrap; gap: 0.38rem; margin-top: auto; padding-top: 0.35rem; }
  .chip { font: 500 0.72rem var(--font-mono); padding: 0.22rem 0.54rem; border-radius: 6px; background: var(--bg-alt); border: 1px solid var(--line-subtle); color: var(--muted); }
  .card-links { display: flex; flex-wrap: wrap; gap: 0.8rem; margin-top: 0.35rem; font: 600 0.84rem var(--font-sans); }

  .tooling-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1rem; margin-bottom: 1.75rem; }
  .tool-card { background: var(--surface); border: 1px solid var(--line); border-radius: 16px; padding: 1.15rem; display: flex; flex-direction: column; gap: 0.45rem; }
  .tool-pkg { font: 600 0.82rem var(--font-mono); color: var(--accent-strong); word-break: break-word; }
  .roi-grid { display: grid; gap: 0.8rem; }
  .roi-row {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 14px;
    padding: 1rem 1.15rem; display: grid; grid-template-columns: 1.35fr 1fr 1fr 1fr; gap: 0.85rem; align-items: start;
  }
  .roi-row strong { display: block; font-size: 0.92rem; margin-bottom: 0.2rem; }
  .roi-label { display: block; font: 600 0.68rem var(--font-mono); letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); margin-bottom: 0.2rem; }
  .roi-save { color: var(--accent-strong); font-weight: 700; font-size: 0.88rem; }

  .exp-list { display: grid; gap: 1.5rem; }
  .exp-item { padding-inline-start: 1.35rem; border-inline-start: 3px solid var(--accent); }
  .exp-meta { font: 600 0.78rem var(--font-mono); color: var(--accent-strong); text-transform: uppercase; letter-spacing: 0.08em; }
  .exp-item h3 { margin: 0.25rem 0 0.25rem; font-size: 1.2rem; }
  .exp-scope { font-size: 0.88rem; color: var(--muted); margin-bottom: 0.65rem; }
  .exp-item ul { margin: 0; padding-inline-start: 1.15rem; color: var(--muted); font-size: 0.94rem; }
  .exp-item li { margin-bottom: 0.4rem; }

  .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1.4rem; }
  .skill-group h3 { display: flex; align-items: center; gap: 0.5rem; font: 700 0.8rem var(--font-mono); text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-strong); margin: 0 0 0.6rem; }
  .skill-group ul { margin: 0; padding: 0; list-style: none; font-size: 0.92rem; color: var(--muted); line-height: 1.85; }
  .skill-group li { display: inline; }
  .skill-group li.core { font-weight: 700; color: var(--text); }
  .skill-group li:not(:last-child)::after { content: ' · '; color: var(--accent); opacity: 0.6; }

  .contact-section { text-align: center; background: var(--hero-wash), var(--bg); }
  .contact-section .cta-row { justify-content: center; margin-top: 1.2rem; }
  .footer-note { margin-top: 2rem; font: 500 0.78rem var(--font-mono); color: var(--muted); }

  .mobile-drawer-backdrop { display: none; position: fixed; inset: 0; z-index: 80; background: rgba(4, 4, 10, 0.72); backdrop-filter: blur(4px); }
  .mobile-drawer {
    display: none; position: fixed; inset-block: 0; inset-inline-end: 0; z-index: 81;
    width: min(290px, 84vw); background: var(--surface); border-inline-start: 1px solid var(--line);
    padding: 1.25rem; flex-direction: column; gap: 0.85rem;
  }
  .mobile-drawer.open { display: flex; }
  .mobile-drawer-backdrop.open { display: block; }
  .mobile-drawer a { text-decoration: none; color: var(--text); font: 600 0.95rem var(--font-mono); padding: 0.55rem 0; border-bottom: 1px solid var(--line-subtle); }

  @media (max-width: 860px) {
    .hero-grid { grid-template-columns: 1fr; }
    .roi-row { grid-template-columns: 1fr; }
  }
  @media (max-width: 720px) {
    .header-nav { display: none; }
    .mobile-toggle { display: inline-grid; }
  }
`;
