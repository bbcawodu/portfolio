/** Styles for Funimation/Crunchyroll Before-vs-After impact cards and the live published npm package directory. */
export const PORTFOLIO_SECTION_STYLES = `
  .deliverables-grid { display: grid; gap: 1.15rem; margin-bottom: 2rem; }
  .deliv-card {
    background: var(--surface); border: 1px solid var(--line-subtle);
    border-inline-start: 3px solid var(--accent); border-radius: 16px;
    padding: 1.3rem 1.35rem; display: grid; gap: 0.75rem;
  }
  .deliv-card[hidden] { display: none; }
  .deliv-top { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 0.5rem; }
  .deliv-co {
    font: 700 0.74rem var(--font-mono); letter-spacing: 0.09em; text-transform: uppercase;
    color: var(--accent-strong);
  }
  .deliv-scope { font: 500 0.76rem var(--font-mono); color: var(--accent-cyan); }
  .deliv-card h3 { margin: 0; font-size: 1.16rem; line-height: 1.3; }
  .deliv-desc { margin: 0; font-size: 0.93rem; color: var(--text); opacity: 0.92; }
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

  .prior-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(270px, 1fr)); gap: 1rem; }
  .prior-card {
    background: var(--surface); border: 1px solid var(--line-subtle);
    border-radius: 14px; padding: 1.1rem 1.2rem; display: flex; flex-direction: column; gap: 0.38rem;
  }
  .prior-card h4 { margin: 0; font-size: 1rem; }
  .prior-card p { margin: 0; font-size: 0.86rem; color: var(--muted); }

  .pkg-group-title {
    font: 700 0.78rem var(--font-mono); letter-spacing: 0.12em; text-transform: uppercase;
    color: var(--accent-cyan); margin: 1.5rem 0 0.75rem;
  }
  .pkg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 0.7rem; }
  .pkg-link-card {
    display: flex; flex-direction: column; gap: 0.3rem; text-decoration: none;
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px;
    padding: 0.82rem 0.95rem; transition: border-color 140ms ease, transform 140ms ease;
  }
  .pkg-link-card:hover { border-color: var(--accent); transform: translateY(-1px); }
  .pkg-link-head { display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; }
  .pkg-name { font: 600 0.79rem var(--font-mono); color: var(--accent-strong); word-break: break-word; }
  .pkg-ver { font: 600 0.7rem var(--font-mono); color: var(--accent-cyan); flex-shrink: 0; }
  .pkg-desc { font-size: 0.8rem; color: var(--muted); line-height: 1.45; }

  .sys-preview {
    display: block; border-radius: 10px; overflow: hidden; margin-bottom: 0.35rem;
    border: 1px solid var(--line-subtle); background: #050a11; aspect-ratio: 16 / 9;
  }
  .sys-preview img {
    width: 100%; height: 100%; object-fit: cover; object-position: top center;
    display: block; transition: transform 220ms ease;
  }
  .sys-preview:hover img { transform: scale(1.025); }
  .systems-grid { gap: 1.35rem; }
  .sys-card { padding: 1.3rem 1.4rem; gap: 0.72rem; }
  .deliv-card { padding: 1.3rem 1.4rem; gap: 0.78rem; }
  .jwks-bar {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.9rem;
    background: var(--surface); border: 1px solid var(--line-subtle); border-inline-start: 4px solid var(--accent-cyan);
    border-radius: 12px; padding: 0.95rem 1.15rem; margin-bottom: 1.25rem;
  }
  .jwks-copy { display: grid; gap: 0.2rem; }
  .jwks-title { font-weight: 700; font-size: 0.92rem; color: var(--text); }
  .jwks-status { font: 500 0.78rem var(--font-mono); color: var(--muted); word-break: break-word; }
  .jwks-status.ok { color: #4ade80; }
  .jwks-status.fail { color: #fbbf24; }
  abbr[title] { text-decoration: underline dotted var(--accent-cyan); text-underline-offset: 3px; cursor: help; }
  .glossary-panel {
    background: var(--surface); border: 1px solid var(--line-subtle); border-radius: 12px;
    padding: 0.85rem 1rem; font-size: 0.83rem;
  }
  .glossary-summary {
    list-style: none; cursor: pointer; display: flex; justify-content: space-between;
    align-items: center; flex-wrap: wrap; gap: 0.5rem; color: var(--text);
  }
  .glossary-summary::-webkit-details-marker { display: none; }
  .glossary-chip {
    font: 700 0.7rem var(--font-mono); padding: 0.2rem 0.55rem; border-radius: 999px;
    border: 1px solid var(--line-subtle); color: var(--accent-cyan);
  }
  .glossary-grid { margin-top: 0.85rem; display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 0.65rem; }
  .glossary-card {
    background: var(--bg); border: 1px solid var(--line-subtle); border-radius: 10px;
    padding: 0.68rem 0.82rem; display: grid; gap: 0.24rem;
  }
  .glossary-term { color: var(--accent-strong); font-size: 0.82rem; }
  .glossary-formal { color: var(--text); font-weight: 600; }
  .glossary-plain { color: var(--muted); font-size: 0.78rem; line-height: 1.48; }

  @media (max-width: 860px) {
    .ba-grid { grid-template-columns: 1fr; }
  }
`;
