import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  getAdjacentPages,
  resolvePortfolioHref,
} from './router/index.ts';
import { renderActivePageBody } from './appRoutesRender.ts';
import {
  readPortfolioEcosystemState,
  renderBuildProvenanceDrawer,
} from '../features/ecosystem-stats/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../shared/styles/index.ts';
import type { PortfolioPageId } from '../shared/types.ts';

/** Renders the progressive footer, glossary panel, provenance drawer, and direct contact strip for a portfolio page. */
export function renderPortfolioFooterHtml(
  activePageId: PortfolioPageId,
  basePath: string,
  isFileProtocol = false,
): string {
  const nav = getAdjacentPages(activePageId, readPortfolioEcosystemState());
  const href = (id: PortfolioPageId) => escapeHtml(resolvePortfolioHref(id, basePath, isFileProtocol));

  return `
      <div class="wrap page-footer-stack">
        <div class="page-footer-row">
          <div>
            <div class="section-kicker page-footer-kicker">Page ${nav.index + 1} of ${nav.total} · ${escapeHtml(nav.current.navLabel)}</div>
            <div class="footer-note page-footer-summary">${nav.next ? `Next up: ${escapeHtml(nav.next.summary)}` : 'You have reached the end of the portfolio — connect directly below or return to Overview.'}</div>
          </div>
          <div class="cta-row">
            ${nav.prev ? `<a class="btn" href="${href(nav.prev.id)}" data-route-id="${nav.prev.id}">← ${escapeHtml(nav.prev.navLabel)}</a>` : ''}
            ${nav.next ? `<a class="btn primary" href="${href(nav.next.id)}" data-route-id="${nav.next.id}">Next: ${escapeHtml(nav.next.navLabel)} →</a>` : `<a class="btn primary" href="${href('home')}" data-route-id="home">Back to Overview →</a>`}
          </div>
        </div>
        <sbc-glossary-panel id="portfolio-glossary" heading="Systems, Streaming &amp; Platform Glossary"></sbc-glossary-panel>
        ${renderBuildProvenanceDrawer(basePath)}
        <div class="contact-strip" aria-label="Direct Contact Information">
          <div>
            <strong>Bradley Awodu</strong> · Staff / Principal Client Platform, Streaming &amp; Systems Engineer · <span>Remote US / Chicago / Global</span>
          </div>
          <div class="cta-row">
            <a class="btn primary" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">LinkedIn ↗</a>
            <a class="btn" href="mailto:awodubradley@gmail.com">awodubradley@gmail.com ↗</a>
            <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub (@bbcawodu) ↗</a>
            <a class="btn" href="https://www.npmjs.com/~bbcawodu" target="_blank" rel="noopener">npm Packages ↗</a>
          </div>
        </div>
      </div>
  `;
}

/** Renders Bradley Awodu's platform-agnostic, multi-page portfolio with consolidated `<sbc-side-nav>`, `<sbc-persona-lens>`, `<sbc-guided-tour>`, and DevTools dock. */
export function renderPortfolioHtml(
  basePath: string,
  activePageId: PortfolioPageId = 'home',
  isFileProtocol = false,
  includeInlineStyle = true,
): string {
  const styleBlock = includeInlineStyle ? `<style>${PORTFOLIO_ALL_STYLES}</style>` : '';

  return `
    ${styleBlock}
    <a class="skip-link" href="#main">Skip to main content</a>
    <div class="portfolio-shell" id="portfolio-shell">
      <sbc-side-nav id="portfolio-nav" layout="top-bar"></sbc-side-nav>
      <main id="main" class="portfolio-main" tabindex="-1" data-active-page="${activePageId}">
        <div class="wrap portfolio-persona-slot">
          <sbc-persona-lens id="portfolio-persona-lens" aria-label="6-Role Stakeholder Deep Dive"></sbc-persona-lens>
        </div>
        <sbc-notification-center id="portfolio-notifs"></sbc-notification-center>
        <div id="portfolio-tour-slot" class="wrap portfolio-tour-slot">
          <sbc-guided-tour id="portfolio-guided-tour" aria-label="Interactive Guided Walkthrough"></sbc-guided-tour>
        </div>
        <section id="portfolio-view">${renderActivePageBody(activePageId, basePath, isFileProtocol)}</section>
      </main>
      <footer id="portfolio-footer" class="page-footer" aria-label="Contact and Where to Go Next">
        ${renderPortfolioFooterHtml(activePageId, basePath, isFileProtocol)}
      </footer>
    </div>
    <div class="portfolio-devtools-dock">
      <sbc-layout-inspector id="portfolio-layout-inspector" hide-trigger></sbc-layout-inspector>
      <sbc-devtools-overlay id="portfolio-devtools" compact hide-trigger></sbc-devtools-overlay>
    </div>
  `;
}
