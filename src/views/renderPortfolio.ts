import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  npmPackageUrl,
  ORGANIZATIONS_AND_PLATFORMS,
  PORTFOLIO_FACTS,
} from '../data/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../styles/index.ts';
import {
  renderCareerDeliverablesHtml,
  renderPublishedPackagesHtml,
  renderSkillGroupsHtml,
  renderSystemsCardsHtml,
  renderToolingAndRoiHtml,
} from './renderSections.ts';

function npmLink(name: string, label = name): string {
  return `<a href="${escapeHtml(npmPackageUrl(name))}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

/** Renders Bradley Awodu's complete zero-framework portfolio markup backed by his own tooling. */
export function renderPortfolioHtml(basePath: string): string {
  return `
    <style>${PORTFOLIO_ALL_STYLES}</style>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand-link" href="#top"><span class="brand-mark" aria-hidden="true">BA</span><span>Bradley Awodu</span></a>
        <nav class="header-nav" aria-label="Primary Navigation">
          <a href="#experience">Impact</a>
          <a href="#systems">Systems</a>
          <a href="#tooling">My Tooling</a>
          <a href="#packages">22 Packages</a>
          <a href="#skills">Skills</a>
          <a href="#contact">Contact</a>
        </nav>
        <div class="header-actions">
          <button id="theme-toggle" class="icon-btn" type="button" aria-label="Toggle light and dark theme">☀</button>
          <button id="mobile-menu-btn" class="icon-btn mobile-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false">☰</button>
        </div>
      </div>
    </header>

    <div id="mobile-backdrop" class="mobile-drawer-backdrop" aria-hidden="true"></div>
    <aside id="mobile-drawer" class="mobile-drawer" aria-label="Mobile Navigation">
      <button id="mobile-close-btn" class="icon-btn" type="button" aria-label="Close navigation menu" style="align-self:flex-end;">✕</button>
      <a href="#experience">Funimation &amp; Crunchyroll Impact</a>
      <a href="#systems">Systems &amp; Live Demos</a>
      <a href="#tooling">Built With My Tooling &amp; ROI</a>
      <a href="#packages">22 Published npm Packages</a>
      <a href="#skills">Technical Skills</a>
      <a href="#contact">Contact</a>
    </aside>

    <main id="top">
      <section class="hero">
        <div class="wrap hero-grid">
          <div>
            <div class="kicker"><span class="kicker-dot" aria-hidden="true"></span>Staff Software Engineer · Client Platforms &amp; Streaming</div>
            <h1>I build the client platforms behind the screen.</h1>
            <p class="hero-lead">Living-room Smart TV architectures, build-once AWS CloudFront delivery pipelines, adaptive video engines, and zero-framework web systems — backed by 4,224 production commits across Funimation &amp; Crunchyroll (Sony) serving 20M+ viewers.</p>
            <ul class="facts">${PORTFOLIO_FACTS.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
            <div class="cta-row">
              <a class="btn primary" href="#experience">Funimation &amp; Crunchyroll Impact</a>
              <a class="btn" href="#systems">Live Systems &amp; Demos</a>
              <a class="btn" href="#packages">22 npm Packages</a>
              <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub</a>
              <a class="btn" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">LinkedIn</a>
            </div>
          </div>

          <aside class="runtime-card" aria-label="Live Tooling Proof">
            <div class="runtime-head">
              <span class="runtime-badge">Built With My Own Tooling</span>
              <sbc-app-version id="portfolio-version"></sbc-app-version>
            </div>
            <p style="margin:0;font-size:0.86rem;color:var(--muted);">This portfolio runs live on my own published npm packages — zero React, zero Vue, zero rebuild-per-environment sprawl.</p>
            <dl class="runtime-kv">
              <div><dt>Runtime Base Path</dt><dd id="rt-base-path">${escapeHtml(basePath || '/')} (${npmLink('@build-once-spa/runtime-base-path', 'npm ↗')})</dd></div>
              <div><dt>Release SHA</dt><dd id="rt-sha">loading version.json...</dd></div>
              <div><dt>UI Engine</dt><dd>${npmLink('@openwebclient/ui-kit', '@openwebclient/ui-kit@0.1.5 ↗')}</dd></div>
              <div><dt>CI &amp; RFC Gate</dt><dd>${npmLink('@build-once-spa/deploy-cli', '@build-once-spa/deploy-cli@0.1.3 ↗')}</dd></div>
            </dl>
            <button id="status-easter-egg" class="status-pill" type="button">⚡ Build once, run anywhere · Click to inspect</button>
          </aside>
        </div>
      </section>

      <section class="marquee-band" aria-label="Organizations and Platforms">
        <div class="wrap">
          <div class="marquee-label">Organizations &amp; Platforms Shipped Across</div>
          <div class="org-strip">${ORGANIZATIONS_AND_PLATFORMS.map((o) => `<span class="org-chip">${escapeHtml(o)}</span>`).join('')}</div>
        </div>
      </section>

      <section id="experience" class="section">
        <div class="wrap">
          <div class="section-kicker">Verified Delivery Record · 4,224 Commits Across 35 Production Repos</div>
          <h2>Funimation &amp; Crunchyroll Contributions — Before vs. After Impact.</h2>
          <p class="section-intro">Detailed architectural breakdown of what I shipped at Funimation (1,852 commits / 14 repos) and Crunchyroll (2,372 commits / 21 repos), paired with transparent before-and-after cost and engineering-time savings (conservative $100/hr blended team baseline).</p>
          <div class="filter-bar" role="tablist" aria-label="Filter career deliverables by company">
            <button type="button" class="filter-btn active" data-company-filter="all">All Sony Streaming (8)</button>
            <button type="button" class="filter-btn" data-company-filter="crunchyroll">Crunchyroll (4)</button>
            <button type="button" class="filter-btn" data-company-filter="funimation">Funimation (4)</button>
          </div>
          ${renderCareerDeliverablesHtml()}
        </div>
      </section>

      <section id="systems" class="section alt">
        <div class="wrap">
          <div class="section-kicker">Selected Open-Source Systems &amp; Live Production Demos</div>
          <h2>Architecture you can run right now.</h2>
          <p class="section-intro">Every system below is MIT open source, strictly typed TypeScript, governed by executable RFCs, and verified with unit, wire-protocol, AWS CDK, and headless Chromium suites.</p>
          <div class="filter-bar" role="tablist" aria-label="Filter systems by domain">
            <button type="button" class="filter-btn active" data-filter="all">All (7)</button>
            <button type="button" class="filter-btn" data-filter="streaming">Streaming &amp; Smart TV (2)</button>
            <button type="button" class="filter-btn" data-filter="healthcare">Healthcare / HIPAA &amp; GovCloud (3)</button>
            <button type="button" class="filter-btn" data-filter="edge">Edge &amp; Build-Once (2)</button>
            <button type="button" class="filter-btn" data-filter="security">Zero-Trust Security (2)</button>
            <button type="button" class="filter-btn" data-filter="systems">RFCs &amp; CS Rigor (2)</button>
          </div>
          <div class="systems-grid">${renderSystemsCardsHtml()}</div>
        </div>
      </section>

      <section id="tooling" class="section">
        <div class="wrap">
          <div class="section-kicker">Dogfooded Production Proof · Before vs. After ROI</div>
          <h2>Built with my own tooling — and why teams adopt it.</h2>
          <p class="section-intro">This site compiles and ships through my published ${npmLink('@build-once-spa/runtime-base-path')}, ${npmLink('@build-once-spa/deploy-cli')}, and ${npmLink('@openwebclient/ui-kit')} packages—the same stack designed to reclaim <strong>1,570+ eng-hrs/yr</strong> and <strong>$35K–$63K/yr</strong> in direct SaaS/CI costs for a 12-engineer team.</p>
          ${renderToolingAndRoiHtml()}
        </div>
      </section>

      <section id="packages" class="section alt">
        <div class="wrap">
          <div class="section-kicker">Live on npmjs.org · Topological Multi-Package Architecture</div>
          <h2>All 22 Published npm Packages.</h2>
          <p class="section-intro">Click any package below to inspect its live registry release, exports, README, and version history directly on npmjs.com.</p>
          ${renderPublishedPackagesHtml()}
        </div>
      </section>

      <section id="skills" class="section">
        <div class="wrap">
          <div class="section-kicker">Technical Depth</div>
          <h2>From the browser frame buffer to the edge CDN.</h2>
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
          <p class="footer-note">Built &amp; shipped with ${npmLink('@build-once-spa/runtime-base-path')} · ${npmLink('@build-once-spa/deploy-cli')} · ${npmLink('@openwebclient/ui-kit')} · <a href="https://github.com/bbcawodu/engineering-rfcs" target="_blank" rel="noopener">RFC-001 v2.7</a></p>
        </div>
      </section>
    </main>
  `;
}
