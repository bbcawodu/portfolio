/** Section filters, system/tooling cards, ROI grid, experience timeline, skills, and contact layout styles. */
export const PORTFOLIO_SECTION_CARD_STYLES = `
  .filter-bar { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-bottom: 1.45rem; }
  .filter-btn {
    display: inline-flex; align-items: center; min-height: var(--min-hit-target, 40px); max-width: 100%;
    padding: 0.44rem 0.88rem; border-radius: 8px; border: 1px solid var(--line-subtle);
    background: var(--surface); color: var(--muted); font: 600 0.78rem/1.2 var(--font-mono); cursor: pointer;
    box-shadow: var(--surface-rim); text-align: start;
    transition: transform 150ms var(--ease-spring), border-color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  .filter-btn.active { background: var(--cta-bg); color: var(--cta-text); border-color: transparent; box-shadow: none; }

  .filter-status { margin: -0.95rem 0 1.2rem; font: 500 0.76rem/1.4 var(--font-mono); color: var(--muted); }
  .filter-empty { margin: 0 0 1.2rem; padding: 0.8rem 1rem; border: 1px dashed var(--line-subtle); border-radius: 10px; color: var(--muted); font-size: 0.88rem; }
  .filter-empty[hidden] { display: none; }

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
  .card-links { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.35rem; font: 600 0.84rem var(--font-sans); }
  .card-links a { display: inline-flex; align-items: center; min-height: var(--min-hit-target, 28px); min-width: var(--min-hit-target, 28px); padding: 0.2rem 0.45rem; border-radius: 6px; }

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
  .exp-item p { max-inline-size: 54ch; }

  .skills-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 1.4rem; }
  .skill-group h3 { display: flex; align-items: center; gap: 0.5rem; font: 700 0.78rem var(--font-mono); text-transform: uppercase; letter-spacing: 0.1em; color: var(--accent-strong); margin: 0 0 0.6rem; }
  .skill-group ul { margin: 0; padding: 0; list-style: none; font-size: 0.92rem; color: var(--muted); line-height: 1.85; }
  .skill-group li { display: inline; }
  .skill-group li.core { font-weight: 700; color: var(--text); }
  .skill-group li:not(:last-child)::after { content: ' · '; color: var(--accent); opacity: 0.6; }

  .contact-section { text-align: center; background: var(--hero-wash), var(--bg); }
  .contact-section .contact-intro { margin-inline: auto; }
  .contact-section .cta-row { justify-content: center; margin-top: 1.2rem; }

  .engagement-trust-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(210px, 100%), 1fr)); gap: 0.75rem; margin-top: 1.5rem; }
  .engagement-trust-pill { background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 10px; box-shadow: var(--surface-rim); padding: 0.8rem 0.95rem; display: flex; flex-direction: column; gap: 0.2rem; }
  .engagement-trust-pill strong { font: 600 0.8rem var(--font-mono); color: var(--text); }
  .engagement-trust-pill span { font-size: 0.8rem; color: var(--muted); line-height: 1.4; }

  @media (max-width: 860px) {
    .hero-grid { grid-template-columns: 1fr; }
    .roi-row { grid-template-columns: 1fr; }
  }
`;
