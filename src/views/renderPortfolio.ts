import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  BUILD_ONCE_ROI_ROWS,
  EXPERIENCE_TIMELINE,
  ORGANIZATIONS_AND_PLATFORMS,
  PORTFOLIO_FACTS,
  PORTFOLIO_SYSTEMS,
  SELF_TOOLING_STACK,
  SKILL_GROUPS,
} from '../data/index.ts';
import { PORTFOLIO_ALL_STYLES } from '../styles/index.ts';

function renderSystemsCards(): string {
  return PORTFOLIO_SYSTEMS.map(
    (item) => `
      <article class="sys-card reveal" data-category="${escapeHtml(item.category)}">
        <span class="sys-tag">${escapeHtml(item.tag)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="sys-impact">${escapeHtml(item.impact)}</div>
        <p>${escapeHtml(item.summary)}</p>
        <div class="sys-proof">${escapeHtml(item.proof)}</div>
        <div class="chip-row">${item.stack.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join('')}</div>
        <div class="card-links">
          ${item.liveUrl ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener">Launch Live Demo ↗</a>` : ''}
          <a href="${escapeHtml(item.repoUrl)}" target="_blank" rel="noopener">Source &amp; Architecture ↗</a>
        </div>
      </article>
    `,
  ).join('');
}

function renderRoiRows(): string {
  return BUILD_ONCE_ROI_ROWS.map(
    (row) => `
      <div class="roi-row reveal">
        <div><strong>${escapeHtml(row.problem)}</strong></div>
        <div><span class="roi-label">Before</span>${escapeHtml(row.beforeCost)}</div>
        <div><span class="roi-label">After My Tooling</span>${escapeHtml(row.afterCost)}</div>
        <div><span class="roi-label">Annual Impact</span><span class="roi-save">${escapeHtml(row.annualSavings)}</span><br/><small>${escapeHtml(row.timeSaved)}</small></div>
      </div>
    `,
  ).join('');
}

/** Renders Bradley Awodu's complete zero-framework portfolio markup backed by his own tooling. */
export function renderPortfolioHtml(basePath: string): string {
  return `
    <style>${PORTFOLIO_ALL_STYLES}</style>
    <header class="site-header">
      <div class="wrap header-row">
        <a class="brand-link" href="#top"><span class="brand-mark" aria-hidden="true">BA</span><span>Bradley Awodu</span></a>
        <nav class="header-nav" aria-label="Primary Navigation">
          <a href="#systems">Systems</a>
          <a href="#tooling">My Tooling</a>
          <a href="#experience">Experience</a>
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
      <a href="#systems">Systems &amp; Demos</a>
      <a href="#tooling">Built With My Tooling</a>
      <a href="#experience">Experience</a>
      <a href="#skills">Technical Skills</a>
      <a href="#contact">Contact</a>
    </aside>

    <main id="top">
      <section class="hero">
        <div class="wrap hero-grid">
          <div>
            <div class="kicker"><span class="kicker-dot" aria-hidden="true"></span>Staff Software Engineer · Client Platforms &amp; Streaming</div>
            <h1>I build the client platforms behind the screen.</h1>
            <p class="hero-lead">Living-room Smart TV architectures, build-once AWS CloudFront delivery pipelines, adaptive video engines, and zero-framework web systems — built to stay fast on 2018 TV silicon and scale cleanly to 20M+ viewers.</p>
            <ul class="facts">${PORTFOLIO_FACTS.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
            <div class="cta-row">
              <a class="btn primary" href="#systems">Explore Systems &amp; Live Demos</a>
              <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub</a>
              <a class="btn" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">LinkedIn</a>
              <a class="btn" href="#tooling">How This Site Was Built</a>
            </div>
          </div>

          <aside class="runtime-card" aria-label="Live Tooling Proof">
            <div class="runtime-head">
              <span class="runtime-badge">Built With My Own Tooling</span>
              <sbc-app-version id="portfolio-version"></sbc-app-version>
            </div>
            <p style="margin:0;font-size:0.86rem;color:var(--muted);">This portfolio runs live on my own published npm packages — zero React, zero Vue, zero rebuild-per-environment sprawl.</p>
            <dl class="runtime-kv">
              <div><dt>Runtime Base Path</dt><dd id="rt-base-path">${escapeHtml(basePath || '/')}</dd></div>
              <div><dt>Release SHA</dt><dd id="rt-sha">loading version.json...</dd></div>
              <div><dt>UI Engine</dt><dd>@openwebclient/ui-kit@0.1.5</dd></div>
              <div><dt>CI &amp; RFC Gate</dt><dd>rfc-score v2.7 · 0 cycles</dd></div>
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

      <section id="systems" class="section">
        <div class="wrap">
          <div class="section-kicker">Selected Open-Source Systems &amp; Live Production Demos</div>
          <h2>Architecture you can run right now.</h2>
          <p class="section-intro">Every system below is MIT open source, strictly typed TypeScript, governed by executable RFCs, and verified with unit, wire-protocol, AWS CDK, and headless Chromium suites.</p>
          <div class="filter-bar" role="tablist" aria-label="Filter systems by domain">
            <button type="button" class="filter-btn active" data-filter="all">All (6)</button>
            <button type="button" class="filter-btn" data-filter="streaming">Streaming &amp; Smart TV</button>
            <button type="button" class="filter-btn" data-filter="edge">Edge &amp; Build-Once</button>
            <button type="button" class="filter-btn" data-filter="security">Zero-Trust Security</button>
            <button type="button" class="filter-btn" data-filter="systems">RFCs &amp; CS Rigor</button>
          </div>
          <div class="systems-grid">${renderSystemsCards()}</div>
        </div>
      </section>

      <section id="tooling" class="section alt">
        <div class="wrap">
          <div class="section-kicker">Dogfooded Production Proof · Before vs. After ROI</div>
          <h2>Built with my own tooling — and why teams adopt it.</h2>
          <p class="section-intro">I didn&rsquo;t build this site with a boilerplate template. It compiles and ships through my own published <code>@build-once-spa/*</code> and <code>@openwebclient/*</code> packages—the same stack designed to cut enterprise SPA infrastructure &amp; CI waste by <strong>$150K+/year</strong> for a 12-engineer team.</p>
          <div class="tooling-grid">
            ${SELF_TOOLING_STACK.map(
              (t) => `<div class="tool-card reveal"><a class="tool-pkg" href="${escapeHtml(t.repoUrl)}" target="_blank" rel="noopener">${escapeHtml(t.pkg)} ↗</a><p style="margin:0;font-size:0.86rem;color:var(--muted);">${escapeHtml(t.role)}</p></div>`,
            ).join('')}
          </div>
          <div class="roi-grid">${renderRoiRows()}</div>
        </div>
      </section>

      <section id="experience" class="section">
        <div class="wrap">
          <div class="section-kicker">Career Track Record</div>
          <h2>Production scale, constrained hardware, calm execution.</h2>
          <div class="exp-list">
            ${EXPERIENCE_TIMELINE.map(
              (e) => `
                <article class="exp-item reveal">
                  <div class="exp-meta">${escapeHtml(e.period)} · ${escapeHtml(e.org)}</div>
                  <h3>${escapeHtml(e.role)}</h3>
                  <div class="exp-scope">${escapeHtml(e.scope)}</div>
                  <ul>${e.highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}</ul>
                </article>
              `,
            ).join('')}
          </div>
        </div>
      </section>

      <section id="skills" class="section alt">
        <div class="wrap">
          <div class="section-kicker">Technical Depth</div>
          <h2>From the browser frame buffer to the edge CDN.</h2>
          <p class="section-intro">Core daily strengths are highlighted; supporting breadth reflects production systems shipped across streaming, fintech, retail, and healthcare.</p>
          <div class="skills-grid">
            ${SKILL_GROUPS.map(
              (g) => `
                <div class="skill-group reveal">
                  <h3><span aria-hidden="true">${escapeHtml(g.icon)}</span>${escapeHtml(g.title)}</h3>
                  <ul>${g.items.map((it) => `<li class="${it.core ? 'core' : ''}">${escapeHtml(it.label)}</li>`).join('')}</ul>
                </div>
              `,
            ).join('')}
          </div>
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
          <p class="footer-note">Built &amp; shipped with @build-once-spa/runtime-base-path · @build-once-spa/deploy-cli · @openwebclient/ui-kit · RFC-001 v2.7</p>
        </div>
      </section>
    </main>
  `;
}
