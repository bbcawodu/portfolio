/** Sticky header, navigation bar, page footer, contact strip, and mobile drawer chrome styles. */
export const PORTFOLIO_CHROME_STYLES = `
  .wrap { width: min(1120px, 100% - 40px); margin-inline: auto; }
  .site-header {
    position: sticky; top: 0; z-index: var(--z-sticky);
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
    display: inline-flex; align-items: center; min-height: 40px;
    text-decoration: none; color: var(--muted);
    font: 500 0.84rem/1 var(--font-sans);
    padding: 0.48rem 0.8rem; border-radius: 8px;
    transition: color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  .header-nav a:hover { color: var(--text); background: color-mix(in srgb, var(--text) 5%, transparent); }
  .header-nav a.active {
    color: var(--text); background: color-mix(in srgb, var(--text) 10%, transparent); font-weight: 600;
  }
  .header-actions { display: flex; align-items: center; gap: 0.55rem; }
  .icon-btn {
    display: inline-grid; place-items: center; width: 40px; height: 40px; min-width: 40px; min-height: 40px; border-radius: 9px;
    border: 1px solid var(--line-subtle); background: var(--surface); color: var(--text);
    box-shadow: var(--surface-rim);
    cursor: pointer; transition: border-color 140ms var(--ease-spring), background 140ms var(--ease-spring), transform 140ms var(--ease-spring);
  }
  .icon-btn:hover { border-color: var(--line); background: var(--surface-elevated); }
  .mobile-toggle { display: none; }

  .page-footer { border-top: 1px solid var(--line-subtle); background: var(--bg-alt); padding: 2rem 0 2.75rem; }
  .page-footer-stack { display: grid; gap: 1.25rem; }
  .page-footer-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  .contact-strip {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.9rem;
    padding-top: 1.15rem; border-top: 1px solid var(--line-subtle); font-size: 0.88rem; color: var(--muted);
  }
  .contact-strip strong { color: var(--text); }
  .footer-note { margin-top: 0.25rem; font: 500 0.8rem var(--font-mono); color: var(--muted); }

  .mobile-drawer-backdrop {
    display: none; position: fixed; inset: 0; z-index: var(--z-modal);
    background: rgba(4, 5, 10, 0.72); backdrop-filter: blur(4px); overscroll-behavior: contain;
  }
  .mobile-drawer {
    display: none; position: fixed; inset-block: 0; inset-inline-end: 0; z-index: calc(var(--z-modal) + 1);
    width: min(290px, 84vw); overflow-y: auto; overscroll-behavior: contain;
    background: var(--surface-elevated); border-inline-start: 1px solid var(--line-subtle);
    box-shadow: var(--surface-rim-strong), var(--shadow);
    padding: 1.25rem; flex-direction: column; gap: 0.6rem;
  }
  .mobile-drawer.open { display: flex; }
  .mobile-drawer-backdrop.open { display: block; }
  .mobile-drawer a {
    display: flex; align-items: center; min-height: 44px;
    text-decoration: none; color: var(--text); font: 500 0.94rem var(--font-sans);
    padding: 0.55rem 0.65rem; border-radius: 8px; border-bottom: 1px solid var(--line-subtle);
  }
  .mobile-drawer a.active {
    background: color-mix(in srgb, var(--text) 10%, transparent);
    color: var(--accent-strong); font-weight: 600;
  }

  @media (max-width: 720px) {
    .header-nav { display: none; }
    .mobile-toggle { display: inline-grid; }
  }
`;
