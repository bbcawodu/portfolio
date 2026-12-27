import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  buildPortfolioHref,
  getAdjacentPages,
  PORTFOLIO_PAGES,
  type PortfolioPageId,
  type PortfolioPageMeta,
} from '../router.ts';
import { selectTotalPublishedPackages } from '../selectors/index.ts';
import { portfolioEcosystemStore } from '../services/ecosystemStore.ts';
import { PORTFOLIO_ALL_STYLES } from '../styles/index.ts';
import { PORTFOLIO_ICONS } from './icons.ts';
import { renderActivePageBody } from './renderActivePage.ts';
import { renderPortfolioGlossaryHtml } from './renderGlossary.ts';
import { renderBuildProvenanceDrawer } from './renderHomePage.ts';
import { renderLayoutInspectorHtml } from './renderLayoutInspector.ts';
import { renderRolePerspectivesHtml } from './renderRolePerspectives.ts';

const MOBILE_BOTTOM_NAV_IDS: ReadonlyArray<{ id: PortfolioPageId; label: string }> = Object.freeze([
  { id: 'home', label: 'Overview' },
  { id: 'impact', label: 'Impact' },
  { id: 'systems', label: 'Systems' },
  { id: 'tooling', label: 'Tooling' },
  { id: 'packages', label: 'Packages' },
]);

function renderNavLabelHtml(page: PortfolioPageMeta, totalPackages: number): string {
  if (page.id === 'packages') {
    return `<span><span data-live-stat="npm-total">${totalPackages}</span> Packages</span>`;
  }

  return escapeHtml(page.navLabel);
}

/** Renders Bradley Awodu's platform-agnostic, multi-page portfolio with active nav and progressive provenance. */
export function renderPortfolioHtml(
  basePath: string,
  activePageId: PortfolioPageId = 'home',
  isFileProtocol = false,
  includeInlineStyle = true,
): string {
  const nav = getAdjacentPages(activePageId);
  const totalPackages = selectTotalPublishedPackages(portfolioEcosystemStore.getState());
  const href = (id: PortfolioPageId) => escapeHtml(buildPortfolioHref(id, basePath, isFileProtocol));
  const styleBlock = includeInlineStyle ? `<style>${PORTFOLIO_ALL_STYLES}</style>` : '';

  return `
    ${styleBlock}
    <a class="skip-link" href="#main">Skip to main content</a>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand-link" href="${href('home')}" data-route-id="home"><span class="brand-mark" aria-hidden="true">BA</span><span>Bradley Awodu</span></a>
        <nav class="header-nav" aria-label="Primary Navigation">
          ${PORTFOLIO_PAGES.map((p) => {
            const on = p.id === activePageId;
            return `<a href="${href(p.id)}" data-route-id="${p.id}" class="${on ? 'active' : ''}" ${on ? 'aria-current="page"' : ''}>${renderNavLabelHtml(p, totalPackages)}</a>`;
          }).join('')}
        </nav>
        <div class="header-actions">
          <button id="layout-inspector-toggle" class="icon-btn inspector-trigger" type="button" aria-label="Inspect Layout (Shift+D)" aria-controls="layout-inspector-drawer" aria-expanded="false" title="Inspect Layout (Shift+D)">${PORTFOLIO_ICONS.layout}<span class="inspector-trigger-label">Inspect Layout</span></button>
          <button id="theme-toggle" class="icon-btn" type="button" aria-label="Toggle light and dark theme">${PORTFOLIO_ICONS.sun}</button>
          <button id="mobile-menu-btn" class="icon-btn mobile-toggle" type="button" aria-label="Open navigation menu" aria-controls="mobile-drawer" aria-expanded="false">${PORTFOLIO_ICONS.menu}</button>
        </div>
      </div>
    </header>

    <div id="mobile-backdrop" class="mobile-drawer-backdrop" aria-hidden="true"></div>
    <aside id="mobile-drawer" class="mobile-drawer" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Mobile Navigation">
      <button id="mobile-close-btn" class="icon-btn" type="button" aria-label="Close navigation menu" style="align-self:flex-end;">${PORTFOLIO_ICONS.close}</button>
      ${PORTFOLIO_PAGES.map((p) => {
        const on = p.id === activePageId;
        return `<a href="${href(p.id)}" data-route-id="${p.id}" class="${on ? 'active' : ''}" ${on ? 'aria-current="page"' : ''}>${renderNavLabelHtml(p, totalPackages)}</a>`;
      }).join('')}
    </aside>
    ${renderLayoutInspectorHtml()}

    <main id="main" tabindex="-1">${renderRolePerspectivesHtml()}${renderActivePageBody(activePageId, basePath, isFileProtocol)}</main>

    <footer class="page-footer" aria-label="Contact and Where to Go Next">
      <div class="wrap page-footer-stack">
        <div class="page-footer-row">
          <div>
            <div class="section-kicker" style="margin-bottom:0.25rem;">Page ${nav.index + 1} of ${nav.total} · ${escapeHtml(nav.current.navLabel)}</div>
            <div class="footer-note" style="margin:0;">${nav.next ? `Next up: ${escapeHtml(nav.next.summary)}` : 'You have reached the end of the portfolio — connect directly below or return to Overview.'}</div>
          </div>
          <div class="cta-row">
            ${nav.prev ? `<a class="btn" href="${href(nav.prev.id)}" data-route-id="${nav.prev.id}">← ${escapeHtml(nav.prev.navLabel)}</a>` : ''}
            ${nav.next ? `<a class="btn primary" href="${href(nav.next.id)}" data-route-id="${nav.next.id}">Next: ${escapeHtml(nav.next.navLabel)} →</a>` : `<a class="btn primary" href="${href('home')}" data-route-id="home">Back to Overview →</a>`}
          </div>
        </div>
        ${renderPortfolioGlossaryHtml()}
        ${renderBuildProvenanceDrawer(basePath)}
        <div class="contact-strip" aria-label="Direct Contact Information">
          <div>
            <strong>Bradley Awodu</strong> · Staff / Principal Client Platform, Streaming &amp; Systems Engineer · <span>Remote US / Chicago / Global</span>
          </div>
          <div class="cta-row">
            <a class="btn primary" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">LinkedIn ↗</a>
            <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub (@bbcawodu) ↗</a>
            <a class="btn" href="https://www.npmjs.com/~bbcawodu" target="_blank" rel="noopener">npm Packages ↗</a>
          </div>
        </div>
      </div>
    </footer>

    <nav class="mobile-bottom-bar" aria-label="Mobile Quick Navigation">
      ${MOBILE_BOTTOM_NAV_IDS.map((item) => {
        const on = item.id === activePageId;
        return `<a href="${href(item.id)}" data-route-id="${item.id}" class="${on ? 'active' : ''}" ${on ? 'aria-current="page"' : ''}>${escapeHtml(item.label)}</a>`;
      }).join('')}
    </nav>
  `;
}
