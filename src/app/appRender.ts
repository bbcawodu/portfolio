import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  getAdjacentPages,
  resolvePortfolioHref,
  selectPageMeta,
} from './router/index.ts';
import {
  renderActivePageBody,
  renderActivePageBodySync,
} from './appRoutesRender.ts';
import {
  readPortfolioEcosystemState,
  renderBuildProvenanceDrawer,
} from '../features/ecosystem-stats/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../shared/styles/index.ts';
import type { PortfolioPageId } from '../shared/types.ts';
import {
  SHELL_LABEL_KEY,
  resolveShellLabel,
  type ShellLabelTranslator,
} from './shellCopy.ts';

/** Renders the progressive footer, glossary panel, provenance drawer, and direct contact strip for a portfolio page. */
export function renderPortfolioFooterHtml(
  activePageId: PortfolioPageId,
  basePath: string,
  isFileProtocol = false,
  t?: ShellLabelTranslator,
): string {
  const nav = getAdjacentPages(activePageId, readPortfolioEcosystemState());
  const href = (id: PortfolioPageId) => escapeHtml(resolvePortfolioHref(id, basePath, isFileProtocol));
  const label = (key: (typeof SHELL_LABEL_KEY)[keyof typeof SHELL_LABEL_KEY]) =>
    escapeHtml(resolveShellLabel(key, t));

  return `
      <div class="wrap page-footer-stack">
        <div class="page-footer-row">
          <div>
            <div class="section-kicker page-footer-kicker">Page ${nav.index + 1} of ${nav.total} · ${escapeHtml(nav.current.navLabel)}</div>
            <div class="footer-note page-footer-summary">${nav.next ? `Next up: ${escapeHtml(nav.next.summary)}` : label(SHELL_LABEL_KEY.footerEndNote)}</div>
          </div>
          <div class="cta-row">
            ${nav.prev ? `<a class="btn" href="${href(nav.prev.id)}" data-route-id="${nav.prev.id}">← ${escapeHtml(nav.prev.navLabel)}</a>` : ''}
            ${nav.next ? `<a class="btn primary" href="${href(nav.next.id)}" data-route-id="${nav.next.id}">Next: ${escapeHtml(nav.next.navLabel)} →</a>` : `<a class="btn primary" href="${href('home')}" data-route-id="home">${label(SHELL_LABEL_KEY.backToOverview)}</a>`}
          </div>
        </div>
        <sbc-glossary-panel id="portfolio-glossary" heading="${label(SHELL_LABEL_KEY.glossaryHeading)}"></sbc-glossary-panel>
        ${renderBuildProvenanceDrawer(basePath)}
        <div class="contact-strip" aria-label="${label(SHELL_LABEL_KEY.contactAria)}">
          <div>
            <strong>Bradley Awodu</strong> · Staff / Principal Client Platform, Streaming &amp; Systems Engineer · <span>Remote US / Chicago / Global</span>
          </div>
          <div class="cta-row">
            <a class="btn primary" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">${label(SHELL_LABEL_KEY.contactLinkedIn)}</a>
            <a class="btn" href="mailto:awodubradley@gmail.com">${label(SHELL_LABEL_KEY.contactEmail)}</a>
            <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">${label(SHELL_LABEL_KEY.contactGitHub)}</a>
            <a class="btn" href="https://www.npmjs.com/~bbcawodu" target="_blank" rel="noopener">${label(SHELL_LABEL_KEY.contactNpm)}</a>
          </div>
        </div>
        <p class="footer-note clean-room-notice"><strong>${label(SHELL_LABEL_KEY.cleanRoomLabel)}</strong> All open-source systems and npm packages showcased on this site are independent personal clean-room works authored on personal time and equipment using public specifications, unaffiliated with any current or former employer. <a href="https://github.com/bbcawodu/portfolio/blob/main/PROVENANCE.md" target="_blank" rel="noopener">PROVENANCE.md ↗</a></p>
      </div>
  `;
}

function assemblePortfolioHtml(
  bodyHtml: string,
  basePath: string,
  activePageId: PortfolioPageId,
  isFileProtocol: boolean,
  includeInlineStyle: boolean,
  t?: ShellLabelTranslator,
): string {
  const styleBlock = includeInlineStyle ? `<style>${PORTFOLIO_ALL_STYLES}</style>` : '';
  const pageMeta = selectPageMeta(activePageId, readPortfolioEcosystemState());
  const label = (key: (typeof SHELL_LABEL_KEY)[keyof typeof SHELL_LABEL_KEY]) =>
    escapeHtml(resolveShellLabel(key, t));

  return `
    ${styleBlock}
    <a class="skip-link" href="#main">${label(SHELL_LABEL_KEY.skipToMain)}</a>
    <div id="portfolio-route-status" role="status" aria-live="polite" class="portfolio-sr-only">Viewing ${escapeHtml(pageMeta.navLabel)} — ${escapeHtml(pageMeta.title)}</div>
    <div class="portfolio-shell" id="portfolio-shell">
      <sbc-side-nav id="portfolio-nav" layout="top-bar"></sbc-side-nav>
      <main id="main" class="portfolio-main" tabindex="-1" data-active-page="${activePageId}">
        <sbc-notification-center id="portfolio-notifs"></sbc-notification-center>
        <section id="portfolio-view">${bodyHtml}</section>
        <div class="wrap portfolio-persona-slot">
          <sbc-persona-lens id="portfolio-persona-lens" aria-label="${label(SHELL_LABEL_KEY.personaAria)}"></sbc-persona-lens>
        </div>
        <div id="portfolio-tour-slot" class="wrap portfolio-tour-slot">
          <sbc-guided-tour id="portfolio-guided-tour" aria-label="${label(SHELL_LABEL_KEY.tourAria)}"></sbc-guided-tour>
        </div>
      </main>
      <footer id="portfolio-footer" class="page-footer" aria-label="${label(SHELL_LABEL_KEY.footerAria)}">
        ${renderPortfolioFooterHtml(activePageId, basePath, isFileProtocol, t)}
      </footer>
    </div>
    <div class="portfolio-devtools-dock">
      <sbc-layout-inspector id="portfolio-layout-inspector" hide-trigger></sbc-layout-inspector>
      <sbc-devtools-overlay id="portfolio-devtools" compact hide-trigger></sbc-devtools-overlay>
    </div>
  `;
}

/** Renders Bradley Awodu's platform-agnostic, multi-page portfolio synchronously when eager (`home`) or cached. */
export function renderPortfolioHtml(
  basePath: string,
  activePageId: PortfolioPageId = 'home',
  isFileProtocol = false,
  includeInlineStyle = true,
): string {
  return assemblePortfolioHtml(
    renderActivePageBodySync(activePageId, basePath, isFileProtocol),
    basePath,
    activePageId,
    isFileProtocol,
    includeInlineStyle,
  );
}

/** Renders Bradley Awodu's multi-page portfolio asynchronously, lazy-loading non-home routes when needed. */
export async function renderPortfolioHtmlAsync(
  basePath: string,
  activePageId: PortfolioPageId = 'home',
  isFileProtocol = false,
  includeInlineStyle = true,
): Promise<string> {
  const bodyHtml = await renderActivePageBody(activePageId, basePath, isFileProtocol);
  return assemblePortfolioHtml(bodyHtml, basePath, activePageId, isFileProtocol, includeInlineStyle);
}
