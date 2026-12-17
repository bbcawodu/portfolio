import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  getPublishedPackageVersion,
  npmPackageUrl,
  ORGANIZATIONS_AND_PLATFORMS,
  PORTFOLIO_FACTS,
  STRUCTURAL_IMPACT_HIGHLIGHTS,
  TOTAL_PUBLISHED_PACKAGES,
} from '../data/index.ts';
import {
  buildPortfolioHref,
  getAdjacentPages,
  PORTFOLIO_PAGES,
  type PortfolioPageId,
} from '../router.ts';
import { PORTFOLIO_ALL_STYLES } from '../styles/index.ts';
import { PORTFOLIO_ICONS } from './icons.ts';
import { renderPortfolioGlossaryHtml } from './renderGlossary.ts';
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

function renderBuildProvenanceDrawer(basePath: string): string {
  const uiKitVer = getPublishedPackageVersion('@openwebclient/ui-kit');
  const govVer = getPublishedPackageVersion('@build-once-spa/governance');
  const deployVer = getPublishedPackageVersion('@build-once-spa/deploy-cli');

  return `
    <details class="provenance-drawer">
      <summary class="provenance-summary">
        <span><strong>Build Provenance</strong> · Platform-Agnostic Zero-Framework Bundle</span>
        <sbc-app-version id="portfolio-version"></sbc-app-version>
      </summary>
      <dl class="runtime-kv">
        <div><dt>Runtime Base Path</dt><dd id="rt-base-path">${escapeHtml(basePath || '/')} (${npmLink('@build-once-spa/runtime-base-path', 'npm ↗')})</dd></div>
        <div><dt>Release SHA</dt><dd id="rt-sha">loading version.json...</dd></div>
        <div><dt>UI Engine</dt><dd>${npmLink('@openwebclient/ui-kit', `@openwebclient/ui-kit@${uiKitVer} ↗`)}</dd></div>
        <div><dt>Governance &amp; Deploy CLI</dt><dd>${npmLink('@build-once-spa/governance', `@build-once-spa/governance@${govVer} ↗`)} · ${npmLink('@build-once-spa/deploy-cli', `deploy-cli@${deployVer} ↗`)}</dd></div>
      </dl>
    </details>
  `;
}

function renderHomePage(basePath: string, isFile: boolean): string {
  const href = (id: PortfolioPageId) => escapeHtml(buildPortfolioHref(id, basePath, isFile));

  return `
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <div class="kicker"><span class="kicker-dot" aria-hidden="true"></span>Staff Software Engineer · Client Platforms &amp; Streaming</div>
          <h1>I build the client platforms behind the screen.</h1>
          <p class="hero-lead">Multi-OEM Smart TV architectures, build-once edge delivery pipelines, adaptive video engines, and zero-framework web systems — unifying 14+ living-room platforms serving 20M+ viewers across Funimation &amp; Crunchyroll (Sony).</p>
          <ul class="facts">${PORTFOLIO_FACTS.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          <div class="cta-row">
            <a class="btn primary" href="${href('impact')}" data-route-id="impact">Funimation &amp; Crunchyroll Impact →</a>
            <a class="btn" href="${href('systems')}" data-route-id="systems">Live Systems &amp; Demos →</a>
            <a class="btn" href="${href('packages')}" data-route-id="packages">${TOTAL_PUBLISHED_PACKAGES} npm Packages →</a>
            <a class="btn" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">LinkedIn ↗</a>
          </div>
        </div>

        <aside class="impact-panel" aria-label="Structural Engineering Impact Summary">
          <div class="impact-panel-head">
            <span>Structural Impact &amp; Leverage</span>
            <span>Verified Record</span>
          </div>
          ${STRUCTURAL_IMPACT_HIGHLIGHTS.map(
            (item) => `
              <div class="impact-metric-row">
                <span class="impact-metric-label">${escapeHtml(item.label)}</span>
                <span class="impact-metric-val">${escapeHtml(item.metric)}</span>
                <span class="impact-metric-detail">${escapeHtml(item.detail)}</span>
              </div>
            `,
          ).join('')}
          <div class="impact-footnote">Audit footnote: corroborated by 4,224 production commits across 35 Sony streaming repos (Funimation &amp; Crunchyroll).</div>
        </aside>
      </div>
    </section>

    <section class="marquee-band" aria-label="Organizations and Platforms">
      <div class="wrap">
        <div class="marquee-label">Organizations &amp; Platforms Shipped Across</div>
        <div class="org-strip">${ORGANIZATIONS_AND_PLATFORMS.map((o) => `<span class="org-chip">${escapeHtml(o)}</span>`).join('')}</div>
      </div>
    </section>

    <section class="section">
      <div class="wrap">
        <div class="section-kicker">30-Second Guided Walk-In · Pick Your Path</div>
        <h2>Explore by what matters most to you.</h2>
        <div class="guide-grid">
          <a class="guide-card" href="${href('impact')}" data-route-id="impact">
            <span class="sys-tag">For Hiring Managers &amp; Engineering Leaders</span>
            <h3>Funimation &amp; Crunchyroll Impact →</h3>
            <p>8 verified production initiatives detailing architectural fan-out, complexity deleted, and before-vs-after ROI.</p>
          </a>
          <a class="guide-card" href="${href('systems')}" data-route-id="systems">
            <span class="sys-tag">For Architects &amp; Technical Reviewers</span>
            <h3>Live Interactive Systems &amp; Demos →</h3>
            <p>Click through the Healthcare/<abbr title="Health Insurance Portability and Accountability Act — US healthcare data privacy standard">HIPAA</abbr> <abbr title="Attribute-Based Access Control — database-level tenant isolation">ABAC</abbr> Simulator, GovCloud 4-Enclave <abbr title="Full-Motion Video — frame-accurate flight-test video & sensor telemetry">FMV</abbr> Console, and Smart TV Media App.</p>
          </a>
          <a class="guide-card" href="${href('tooling')}" data-route-id="tooling">
            <span class="sys-tag">For Platform &amp; Infra Engineers</span>
            <h3>Built With My Tooling &amp; ${TOTAL_PUBLISHED_PACKAGES} Packages →</h3>
            <p>See the cost &amp; engineering-time return (<abbr title="Return on Investment">ROI</abbr>) behind Build-Once-SPA and inspect every published npm package directly.</p>
          </a>
        </div>
      </div>
    </section>
  `;
}

function renderActivePageBody(pageId: PortfolioPageId, basePath: string, isFile: boolean): string {
  if (pageId === 'home') return renderHomePage(basePath, isFile);

  if (pageId === 'impact') {
    return `<section id="experience" class="section">
      <div class="wrap">
        <div class="section-kicker">Structural Impact &amp; Delivery Record · Sony Streaming (Funimation &amp; Crunchyroll)</div>
        <h1>Funimation &amp; Crunchyroll Contributions.</h1>
        <p class="section-intro">Architectural breakdown of multi-OEM unification, playback reliability, and CI/CD leverage across Funimation &amp; Crunchyroll, paired with conservative before-vs-after ROI ($100/hr baseline). Audit footnote: 4,224 commits across 35 production repos.</p>
        <div class="filter-bar" role="tablist" aria-label="Filter career deliverables by company">
          <button type="button" class="filter-btn active" data-company-filter="all">All Sony Streaming (8)</button>
          <button type="button" class="filter-btn" data-company-filter="crunchyroll">Crunchyroll (4)</button>
          <button type="button" class="filter-btn" data-company-filter="funimation">Funimation (4)</button>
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
        <div class="filter-bar" role="tablist" aria-label="Filter systems by domain">
          <button type="button" class="filter-btn active" data-filter="all">All (8)</button>
          <button type="button" class="filter-btn" data-filter="streaming">Streaming &amp; Smart TV (2)</button>
          <button type="button" class="filter-btn" data-filter="healthcare">Healthcare / HIPAA (2)</button>
          <button type="button" class="filter-btn" data-filter="defense">Defense / GovCloud (2)</button>
          <button type="button" class="filter-btn" data-filter="edge">Edge &amp; Build-Once (2)</button>
          <button type="button" class="filter-btn" data-filter="security">Zero-Trust Security (2)</button>
          <button type="button" class="filter-btn" data-filter="systems">RFCs &amp; CS Rigor (2)</button>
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
          <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub (@bbcawodu) ↗</a>
          <a class="btn" href="https://openwebclient.github.io/openwebclient/" target="_blank" rel="noopener">OpenClient Workbench ↗</a>
          <a class="btn" href="https://openwebclient.github.io/best-media-software-system-ever/" target="_blank" rel="noopener">OpenClient Media App ↗</a>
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
