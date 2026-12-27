/** Sticky header, navigation bar, mobile bottom bar, page footer, contact strip, and drawer chrome styles. */
export const PORTFOLIO_CHROME_STYLES = `
  .wrap { width: min(1120px, 100% - 40px); margin-inline: auto; }
  [data-layout-mode="mobile-compact"] .wrap { width: min(1120px, 100% - 28px); }
  [data-layout-mode="mobile-compact"] .header-row { gap: 0.4rem; }
  [data-layout-mode="mobile-compact"] .header-actions { gap: 0.32rem; }
  [data-layout-mode="mobile-compact"] .brand-link { gap: 0.42rem; font-size: 0.78rem; flex-shrink: 1; min-width: 0; overflow: hidden; }
  [data-layout-mode="mobile-compact"] .brand-link span:last-child { overflow: hidden; text-overflow: ellipsis; }
  .site-header {
    position: sticky; top: 0; z-index: var(--z-sticky);
    border-bottom: 1px solid var(--line-subtle);
    background: color-mix(in srgb, var(--bg) 82%, transparent);
    backdrop-filter: blur(18px);
  }
  .header-row { display: flex; align-items: center; justify-content: space-between; height: 64px; gap: 0.75rem; }
  .brand-link {
    display: inline-flex; align-items: center; gap: 0.6rem; flex-shrink: 0; white-space: nowrap;
    text-decoration: none; color: var(--text);
    font: 600 0.84rem/1 var(--font-sans); letter-spacing: 0.04em;
  }
  .brand-mark {
    width: 30px; height: 30px; border-radius: 8px; display: grid; place-items: center; flex-shrink: 0;
    background: var(--surface-elevated); border: 1px solid var(--line);
    color: var(--accent-strong); font: 700 0.86rem var(--font-display);
  }
  .header-nav { display: flex; align-items: center; gap: 0.25rem; flex-wrap: nowrap; white-space: nowrap; min-width: 0; }
  .header-nav a {
    display: inline-flex; align-items: center; min-height: 40px; white-space: nowrap;
    text-decoration: none; color: var(--muted);
    font: 500 0.83rem/1 var(--font-sans);
    padding: 0.45rem 0.68rem; border-radius: 8px;
    transition: color 140ms var(--ease-spring), background 140ms var(--ease-spring);
  }
  .header-nav a:hover { color: var(--text); background: color-mix(in srgb, var(--text) 5%, transparent); }
  .header-nav a.active {
    color: var(--text); background: color-mix(in srgb, var(--text) 10%, transparent); font-weight: 600;
  }
  .header-actions { display: flex; align-items: center; gap: 0.5rem; flex-shrink: 0; }
  .icon-btn {
    display: inline-grid; place-items: center; width: 40px; height: 40px; min-width: 40px; min-height: 40px;
    flex-shrink: 0; border-radius: 9px;
    border: 1px solid var(--line-subtle); background: var(--surface); color: var(--text);
    box-shadow: var(--surface-rim);
    cursor: pointer; transition: border-color 140ms var(--ease-spring), background 140ms var(--ease-spring), transform 140ms var(--ease-spring);
  }
  .icon-btn:hover { border-color: var(--line); background: var(--surface-elevated); }
  .mobile-toggle { display: none; }

  .mobile-bottom-bar {
    display: none; position: fixed; inset-inline: 0; bottom: 0; z-index: var(--z-sticky);
    grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.2rem;
    padding: 0.35rem 0.45rem calc(0.35rem + env(safe-area-inset-bottom, 0px));
    background: color-mix(in srgb, var(--bg-alt) 92%, transparent);
    border-top: 1px solid var(--line-subtle); backdrop-filter: blur(16px);
  }
  .mobile-bottom-bar a {
    display: grid; place-items: center; min-height: 44px; min-width: 0; padding: 0.25rem 0.2rem;
    border-radius: 8px; text-decoration: none; color: var(--muted);
    font: 600 0.7rem/1.1 var(--font-sans); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .mobile-bottom-bar a.active {
    color: var(--text); background: color-mix(in srgb, var(--text) 12%, transparent);
  }

  .page-footer { border-top: 1px solid var(--line-subtle); background: var(--bg-alt); padding: 2rem 0 2.75rem; }
  .page-footer-stack { display: grid; gap: 1.25rem; }
  .page-footer-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  .page-footer-kicker { margin-bottom: 0.25rem; }
  .contact-strip {
    display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.9rem;
    padding-top: 1.15rem; border-top: 1px solid var(--line-subtle); font-size: 0.88rem; color: var(--muted);
  }
  .contact-strip strong { color: var(--text); }
  .footer-note { margin-top: 0.25rem; font: 500 0.8rem var(--font-mono); color: var(--muted); }
  .page-footer-summary { margin: 0; }
  .mobile-drawer-close { align-self: flex-end; }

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

  [data-nav-chrome="top-bar"] .header-nav { display: flex; }
  [data-nav-chrome="top-bar"] .mobile-toggle { display: none; }
  [data-nav-chrome="top-bar-drawer"] .header-nav,
  [data-nav-chrome="bottom-bar"] .header-nav { display: none; }
  [data-nav-chrome="top-bar-drawer"] .mobile-toggle,
  [data-nav-chrome="bottom-bar"] .mobile-toggle { display: inline-grid; }
  [data-nav-chrome="bottom-bar"] .mobile-bottom-bar { display: grid; }
  [data-nav-chrome="bottom-bar"] .page-footer { padding-bottom: 5.5rem; }
  [data-nav-chrome="collapsed-rail"] .header-nav a,
  [data-nav-chrome="collapsed-rail"] .icon-btn,
  [data-nav-chrome="collapsed-rail"] .btn,
  [data-nav-chrome="collapsed-rail"] .filter-btn { min-height: 48px; }

  @media (max-width: 1023px) {
    :root:not([data-nav-chrome]) .header-nav { display: none; }
    :root:not([data-nav-chrome]) .mobile-toggle { display: inline-grid; }
  }
`;
