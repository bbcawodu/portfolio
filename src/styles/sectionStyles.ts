/** Styles for Funimation/Crunchyroll Before-vs-After impact cards and the 22-package npm directory. */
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

  @media (max-width: 860px) {
    .ba-grid { grid-template-columns: 1fr; }
  }
`;
