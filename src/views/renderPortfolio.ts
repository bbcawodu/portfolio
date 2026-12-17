import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { npmPackageUrl, TOTAL_PUBLISHED_PACKAGES } from '../data/index.ts';
import {
  buildPortfolioHref,
  getAdjacentPages,
  PORTFOLIO_PAGES,
  type PortfolioPageId,
} from '../router.ts';
import { PORTFOLIO_ALL_STYLES } from '../styles/index.ts';
import { PORTFOLIO_ICONS } from './icons.ts';
import {
  renderEcosystemTopologyDiagramHtml,
  renderStreamingUnificationDiagramHtml,
} from './renderArchitectureDiagrams.ts';
import { renderExecutiveWalkthroughHtml } from './renderExecutiveWalkthrough.ts';
import { renderPortfolioGlossaryHtml } from './renderGlossary.ts';
import { renderBuildProvenanceDrawer, renderHomePage } from './renderHomePage.ts';
import {
  renderCareerDeliverablesHtml,
  renderLiveAwsJwksBarHtml,
  renderPublishedPackagesHtml,
  renderSkillGroupsHtml,
  renderSystemsCardsHtml,
  renderToolingAndRoiHtml,
} from './renderSections.ts';

function npmLink(name: string, label = name): string {
  return `<a href="${escapeHtml(npmPackageUrl(name))}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

function renderActivePageBody(pageId: PortfolioPageId, basePath: string, isFile: boolean): string {
  if (pageId === 'home') return renderHomePage(basePath, isFile);

  if (pageId === 'impact') {
    const briefUrl = escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }));
    return `<section id="experience" class="section">
      <div class="wrap">
        <div class="section-kicker">Structural Impact &amp; Delivery Record · Sony Streaming (Funimation &amp; Crunchyroll)</div>
        <h1>Funimation &amp; Crunchyroll Contributions.</h1>
        <p class="section-intro">Architectural breakdown of multi-OEM unification, playback reliability, and CI/CD leverage across Funimation &amp; Crunchyroll, paired with conservative before-vs-after ROI ($100/hr baseline). Audit footnote: 4,224 commits across 35 production repos. <a href="${briefUrl}" target="_blank" rel="noopener">Download 1-Page Principal Brief (PDF) ↗</a></p>
        ${renderStreamingUnificationDiagramHtml()}
        <div class="filter-bar" role="tablist" aria-label="Filter career deliverables by company">
          <button type="button" role="tab" aria-selected="true" class="filter-btn active" data-company-filter="all">All Sony Streaming (8)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-company-filter="crunchyroll">Crunchyroll (4)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-company-filter="funimation">Funimation (4)</button>
        </div>
        ${renderCareerDeliverablesHtml()}
      </div>
    </section>`;
  }

  if (pageId === 'systems') {
    return `<section id="systems" class="section alt">
      <div class="wrap">
        <div class="section-kicker">Selected Open-Source Systems &amp; Live Production Demos</div>
        <h1>Architecture you can run right now.</h1>
        <p class="section-intro">Every system below is MIT open source, strictly typed TypeScript, governed by executable RFCs, and verified with unit, wire-protocol, AWS CDK, and headless Chromium suites.</p>
        ${renderEcosystemTopologyDiagramHtml()}
        ${renderExecutiveWalkthroughHtml(basePath)}
        <div class="filter-bar" role="tablist" aria-label="Filter systems by domain">
          <button type="button" role="tab" aria-selected="true" class="filter-btn active" data-filter="all">All (8)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-filter="streaming">Streaming &amp; Smart TV (2)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-filter="healthcare">Healthcare / HIPAA (2)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-filter="defense">Defense / GovCloud (2)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-filter="edge">Edge &amp; Build-Once (2)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-filter="security">Zero-Trust Security (2)</button>
          <button type="button" role="tab" aria-selected="false" class="filter-btn" data-filter="systems">RFCs &amp; CS Rigor (2)</button>
        </div>
        ${renderLiveAwsJwksBarHtml()}
        <div class="systems-grid">${renderSystemsCardsHtml(basePath)}</div>
      </div>
    </section>`;
  }

  if (pageId === 'tooling') {
    return `<section id="tooling" class="section">
      <div class="wrap">
        <div class="section-kicker">Dogfooded Production Proof · Before vs. After ROI</div>
        <h1>Built with my own tooling — and why teams adopt it.</h1>
        <p class="section-intro">This site compiles and ships through my published ${npmLink('@build-once-spa/runtime-base-path')}, ${npmLink('@build-once-spa/governance')}, ${npmLink('@build-once-spa/deploy-cli')}, and ${npmLink('@openwebclient/ui-kit')} packages—designed to reclaim <strong>1,570+ eng-hrs/yr</strong> and <strong>$35K–$63K/yr</strong> in direct SaaS/CI costs for a 12-engineer team.</p>
        ${renderToolingAndRoiHtml()}
      </div>
    </section>`;
  }

  if (pageId === 'packages') {
    return `<section id="packages" class="section alt">
      <div class="wrap">
        <div class="section-kicker">Live on npmjs.org · Topological Multi-Package Architecture</div>
        <h1>All ${TOTAL_PUBLISHED_PACKAGES} Published npm Packages.</h1>
        <p class="section-intro">Click any package below to inspect its live registry release, exports, README, and version history directly on npmjs.com.</p>
        ${renderPublishedPackagesHtml()}
      </div>
    </section>`;
  }

  return `<section id="skills" class="section">
      <div class="wrap">
        <div class="section-kicker">Technical Depth</div>
        <h1>From the browser frame buffer to the edge CDN.</h1>
        <p class="section-intro">Core daily strengths are highlighted; supporting breadth reflects production systems shipped across streaming, fintech, retail, and healthcare.</p>
        <div class="skills-grid">${renderSkillGroupsHtml()}</div>
      </div>
    </section>
    <section id="contact" class="section contact-section">
      <div class="wrap">
        <div class="section-kicker">Let&rsquo;s Build Something Durable</div>
        <h2>Open to Staff / Principal Client Platform, Streaming &amp; Systems roles.</h2>
        <p class="section-intro" style="margin-inline:auto;">If your team ships living-room TV apps, adaptive video players, regulated web platforms, or developer delivery tooling, I&rsquo;d love to talk architecture.</p>
        <div class="cta-row">
          <a class="btn primary" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">Connect on LinkedIn ↗</a>
          <a class="btn" href="${escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }))}" target="_blank" rel="noopener">1-Page Principal Brief (PDF) ↗</a>
          <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub (@bbcawodu) ↗</a>
          <a class="btn" href="https://openwebclient.github.io/openwebclient/" target="_blank" rel="noopener">OpenClient Workbench ↗</a>
        </div>
      </div>
    </section>`;
}

/** Renders Bradley Awodu's platform-agnostic, multi-page portfolio with active nav and progressive provenance. */
export function renderPortfolioHtml(
  basePath: string,
  activePageId: PortfolioPageId = 'home',
  isFileProtocol = false,
): string {
  const nav = getAdjacentPages(activePageId);
  const href = (id: PortfolioPageId) => escapeHtml(buildPortfolioHref(id, basePath, isFileProtocol));

  return `
    <style>${PORTFOLIO_ALL_STYLES}</style>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand-link" href="${href('home')}" data-route-id="home"><span class="brand-mark" aria-hidden="true">BA</span><span>Bradley Awodu</span></a>
        <nav class="header-nav" aria-label="Primary Navigation">
          ${PORTFOLIO_PAGES.map((p) => {
            const on = p.id === activePageId;
            return `<a href="${href(p.id)}" data-route-id="${p.id}" class="${on ? 'active' : ''}" ${on ? 'aria-current="page"' : ''}>${escapeHtml(p.navLabel)}</a>`;
          }).join('')}
        </nav>
        <div class="header-actions">
          <button id="theme-toggle" class="icon-btn" type="button" aria-label="Toggle light and dark theme">${PORTFOLIO_ICONS.sun}</button>
          <button id="mobile-menu-btn" class="icon-btn mobile-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false">${PORTFOLIO_ICONS.menu}</button>
        </div>
      </div>
    </header>

    <div id="mobile-backdrop" class="mobile-drawer-backdrop" aria-hidden="true"></div>
    <aside id="mobile-drawer" class="mobile-drawer" aria-label="Mobile Navigation">
      <button id="mobile-close-btn" class="icon-btn" type="button" aria-label="Close navigation menu" style="align-self:flex-end;">${PORTFOLIO_ICONS.close}</button>
      ${PORTFOLIO_PAGES.map((p) => `<a href="${href(p.id)}" data-route-id="${p.id}" class="${p.id === activePageId ? 'active' : ''}">${escapeHtml(p.navLabel)}</a>`).join('')}
    </aside>

    <main id="top">${renderActivePageBody(activePageId, basePath, isFileProtocol)}</main>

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
  `;
}
