/** Styles for Leading Anime Streaming Platforms Before-vs-After impact cards and the live published npm package directory. */
export const PORTFOLIO_SECTION_STYLES = `
  .deliverables-grid { display: grid; gap: 1.15rem; margin-bottom: 2rem; }
  .deliv-card {
    background: var(--surface); border: 1px solid var(--line-subtle);
    border-inline-start: 3px solid var(--accent); border-radius: 16px;
    box-shadow: var(--surface-rim); padding: 1.3rem 1.35rem; display: grid; gap: 0.75rem;
  }
  .deliv-card[hidden] { display: none; }
  .deliv-top { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 0.5rem; }
  .deliv-co {
    font: 700 0.74rem var(--font-mono); letter-spacing: 0.09em; text-transform: uppercase;
    color: var(--accent-strong);
  }
  .deliv-scope { font: 500 0.76rem var(--font-mono); color: var(--accent-cyan); }
  .deliv-card h3 { margin: 0; font-size: 1.16rem; line-height: 1.3; }
  .deliv-desc { margin: 0; font-size: 0.93rem; color: var(--text); opacity: 0.92; max-inline-size: 54ch; }
  .ba-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0.75rem; }
  .ba-box {
    background: var(--bg-alt); border: 1px solid var(--line-subtle);
    border-radius: 10px; padding: 0.72rem 0.85rem; font-size: 0.84rem; color: var(--muted);
  }
  .ba-box.impact { border-color: var(--line); color: var(--text); }
  .ba-box.impact strong { color: var(--accent-strong); }
  .ba-label {
    display: block; font: 700 0.68rem var(--font-mono); letter-spacing: 0.09em;
    text-transform: uppercase; color: var(--muted); margin-bottom: 0.28rem;
  }
  .ba-box.impact .ba-label { color: var(--accent-strong); }

  .prior-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(270px, 100%), 1fr)); gap: 1rem; }
  .prior-card {
    background: var(--surface); border: 1px solid var(--line-subtle);
    border-radius: 14px; box-shadow: var(--surface-rim); padding: 1.1rem 1.2rem; display: flex; flex-direction: column; gap: 0.38rem;
  }
  .prior-card h4 { margin: 0; font-size: 1rem; }
  .prior-card p { margin: 0; font-size: 0.81rem; color: var(--muted); }

  .pkg-group-title {
    font: 700 0.78rem var(--font-mono); letter-spacing: 0.12em; text-transform: uppercase;
    color: var(--accent-cyan); margin: 1.5rem 0 0.75rem;
  }
  .pkg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr)); gap: 0.75rem; }
  .pkg-link-card {
    display: flex; flex-direction: column; gap: 0.36rem;
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px;
    box-shadow: var(--surface-rim); padding: 0.9rem 1rem;
    transition: border-color 140ms var(--ease-spring), box-shadow 140ms var(--ease-spring);
  }
  @media (hover: hover) { .pkg-link-card:hover { border-color: var(--line); box-shadow: 0 10px 24px rgba(0, 0, 0, 0.18), var(--surface-rim); } }
  .pkg-link-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
  .pkg-name { font: 600 0.79rem var(--font-mono); color: var(--text); word-break: break-word; }
  .pkg-ver { font: 600 0.7rem var(--font-mono); color: var(--accent-cyan); flex-shrink: 0; }
  .pkg-value { font: 600 0.69rem var(--font-mono); letter-spacing: 0.05em; text-transform: uppercase; color: var(--accent-strong); }
  .pkg-desc { font-size: 0.8rem; color: var(--muted); line-height: 1.45; }
  .pkg-actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: auto; padding-top: 0.35rem; font: 600 0.76rem var(--font-mono); }
  .pkg-actions a { display: inline-flex; align-items: center; min-height: var(--min-hit-target, 28px); min-width: var(--min-hit-target, 28px); padding: 0.2rem 0.4rem; border-radius: 6px; }
  .roi-pkg-list { display: flex; flex-wrap: wrap; gap: 0.35rem; margin-top: 0.45rem; }
  .roi-pkg-pill {
    display: inline-flex; align-items: center; gap: 0.2rem; padding: 0.1rem 0.35rem; border-radius: 6px;
    background: var(--bg-alt); border: 1px solid var(--line-subtle); font: 600 0.71rem var(--font-mono);
  }
  .roi-pkg-pill a { display: inline-flex; align-items: center; min-height: var(--min-hit-target, 28px); min-width: var(--min-hit-target, 28px); padding: 0.15rem 0.35rem; text-decoration: none; color: var(--accent-strong); }
  .roi-pkg-pill a:hover { color: var(--text); text-decoration: underline; }
  .roi-pkg-sub { color: var(--accent-cyan) !important; padding-inline-start: 0.35rem; border-inline-start: 1px solid var(--line-subtle); }

  .sys-preview {
    display: block; border-radius: 10px; overflow: hidden; margin-bottom: 0.35rem;
    border: 1px solid var(--line-subtle); aspect-ratio: 16 / 9;
  }
  .sys-preview img {
    width: 100%; height: 100%; object-fit: cover; object-position: top center;
    display: block; transition: transform 220ms var(--ease-spring);
  }
  @media (hover: hover) { .sys-preview:hover img { transform: scale(1.025); } }
  .systems-grid { gap: 1.35rem; }
  .sys-card { padding: 1.3rem 1.4rem; gap: 0.72rem; }
  .deliv-card { padding: 1.3rem 1.4rem; gap: 0.78rem; }
  .jwks-bar {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.9rem;
    background: var(--surface); border: 1px solid var(--line-subtle); border-inline-start: 4px solid var(--accent-cyan);
    box-shadow: var(--surface-rim); border-radius: 12px; padding: 0.95rem 1.15rem; margin-bottom: 1.25rem;
  }
  .jwks-copy { display: grid; gap: 0.2rem; }
  .jwks-title { font-weight: 700; font-size: 0.92rem; color: var(--text); }
  .jwks-status { font: 500 0.78rem var(--font-mono); color: var(--muted); word-break: break-word; }
  .jwks-status.ok { color: var(--status-ok); }
  .jwks-status.fail { color: var(--status-warn); }
  abbr[title] { text-decoration: underline dotted var(--accent-cyan); text-underline-offset: 3px; cursor: help; }
  .glossary-panel {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px;
    box-shadow: var(--surface-rim); padding: 0.65rem 1rem; font-size: 0.83rem;
  }
  .glossary-summary {
    list-style: none; cursor: pointer; display: flex; justify-content: space-between;
    align-items: center; flex-wrap: wrap; gap: 0.5rem; min-height: 40px; color: var(--text);
  }
  .glossary-summary::-webkit-details-marker { display: none; }
  .glossary-chip {
    font: 700 0.7rem var(--font-mono); padding: 0.2rem 0.55rem; border-radius: 999px;
    border: 1px solid var(--line-subtle); color: var(--accent-cyan);
  }
  .glossary-grid { margin-top: 0.85rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(290px, 100%), 1fr)); gap: 0.65rem; }
  .glossary-card {
    background: var(--bg); border: 1px solid var(--line-subtle); border-radius: 10px;
    padding: 0.68rem 0.82rem; display: grid; gap: 0.24rem;
  }
  .glossary-term { color: var(--accent-strong); font-size: 0.82rem; }
  .glossary-formal { color: var(--text); font-weight: 600; }
  .glossary-plain { color: var(--muted); font-size: 0.78rem; line-height: 1.48; }

  @media (max-width: 860px) {
    .ba-grid { grid-template-columns: 1fr; }
    .roi-pkg-pill a, .pkg-actions a, .card-links a, .runtime-kv a, .persona-lens-pill { min-height: 45px; min-width: 45px; }
  }
`;
