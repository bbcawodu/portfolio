import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../config/index.ts';
import {
  PORTFOLIO_SYSTEMS,
  STREAMING_CAREER_DELIVERABLES,
  type ProjectCategory,
} from '../data/index.ts';
import type { PortfolioPageId } from '../router/index.ts';
import { readTotalPublishedPackages } from '../selectors/index.ts';
import {
  renderEcosystemTopologyDiagramHtml,
  renderExecutiveWalkthroughHtml,
  renderGuidedTourHtml,
  renderStreamingUnificationDiagramHtml,
} from '../components/index.ts';
import { renderCareerDeliverablesHtml, renderSkillGroupsHtml } from './renderCareerAndSkills.ts';
import { renderHomePage } from './renderHomePage.ts';
import {
  renderPublishedPackagesHtml,
  renderToolingAndRoiHtml,
} from './renderPackagesAndTooling.ts';
import {
  renderLiveAwsJwksBarHtml,
  renderSystemsCardsHtml,
} from './renderSections.ts';

function countSystemsInCategory(category: ProjectCategory): number {
  if (category === 'all') return PORTFOLIO_SYSTEMS.length;

  return PORTFOLIO_SYSTEMS.filter((item) => item.categories.includes(category)).length;
}

/** Renders the main landmark body for the active portfolio route. */
export function renderActivePageBody(
  pageId: PortfolioPageId,
  basePath: string,
  isFile: boolean,
): string {
  if (pageId === 'home') return renderHomePage(basePath, isFile);

  if (pageId === 'impact') {
    const briefUrl = escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }));
    const allCount = STREAMING_CAREER_DELIVERABLES.length;
    const crunchyrollCount = STREAMING_CAREER_DELIVERABLES.filter((d) => d.company.startsWith('Crunchyroll')).length;
    const funimationCount = allCount - crunchyrollCount;

    return `<section id="experience" class="section">
      <div class="wrap">
        <div class="section-kicker">Structural Impact &amp; Delivery Record · Sony Streaming (Funimation &amp; Crunchyroll)</div>
        <h1>Funimation &amp; Crunchyroll Contributions.</h1>
        <p class="section-intro">Architectural breakdown of 0-to-1 Samsung &amp; LG Smart TV launch leadership, multi-OEM unification, playback reliability, and CI/CD leverage across Funimation &amp; Crunchyroll, paired with conservative before-vs-after ROI ($100/hr baseline). Audit footnote: 4,224 commits across 35 production repos. <a href="${briefUrl}" target="_blank" rel="noopener">Download 1-Page Principal Brief (PDF) ↗</a></p>
        ${renderStreamingUnificationDiagramHtml()}
        <div class="filter-bar" role="tablist" aria-label="Filter career deliverables by company">
          <button type="button" role="tab" id="impact-filter-tab-all" aria-controls="impact-filter-panel" tabindex="0" aria-selected="true" class="filter-btn active" data-company-filter="all">All Sony Streaming (${allCount})</button>
          <button type="button" role="tab" id="impact-filter-tab-crunchyroll" aria-controls="impact-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-company-filter="crunchyroll">Crunchyroll (${crunchyrollCount})</button>
          <button type="button" role="tab" id="impact-filter-tab-funimation" aria-controls="impact-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-company-filter="funimation">Funimation (${funimationCount})</button>
        </div>
        <div id="impact-filter-panel" role="tabpanel" aria-labelledby="impact-filter-tab-all">
          <p id="impact-filter-status" class="filter-status" role="status" aria-live="polite">Showing ${allCount} of ${allCount} deliverables · All Sony Streaming</p>
          <p id="impact-filter-empty" class="filter-empty" hidden>No deliverables match this company filter. Select All Sony Streaming to see every deliverable.</p>
          ${renderCareerDeliverablesHtml()}
        </div>
      </div>
    </section>`;
  }

  if (pageId === 'systems') {
    return `<section id="systems" class="section alt">
      <div class="wrap">
        <div class="section-kicker">Selected Open-Source Systems &amp; Live Production Demos</div>
        <h1>Architecture you can run right now.</h1>
        <p class="section-intro">Every system below is MIT open source, governed by executable RFCs, and verified with unit, wire-protocol, IaC policy, and headless Chromium suites. Authored in maximum-strict TypeScript; configurably governs repositories across a continuous [0, 1] typing topology from dynamic/legacy to maximum-strict across Web, Python, C#/ASP.NET, and C++.</p>
        ${renderExecutiveWalkthroughHtml(basePath)}
        ${renderGuidedTourHtml('systems')}
        ${renderEcosystemTopologyDiagramHtml()}
        <div class="filter-bar systems-filter-bar" role="tablist" aria-label="Filter systems by domain">
          <button type="button" role="tab" id="systems-filter-tab-all" aria-controls="systems-filter-panel" tabindex="0" aria-selected="true" class="filter-btn active" data-filter="all">All (${countSystemsInCategory('all')})</button>
          <button type="button" role="tab" id="systems-filter-tab-streaming" aria-controls="systems-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-filter="streaming">Streaming &amp; TV (${countSystemsInCategory('streaming')})</button>
          <button type="button" role="tab" id="systems-filter-tab-healthcare" aria-controls="systems-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-filter="healthcare">Healthcare &amp; Bio (${countSystemsInCategory('healthcare')})</button>
          <button type="button" role="tab" id="systems-filter-tab-defense" aria-controls="systems-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-filter="defense">Defense / Air-Gap (${countSystemsInCategory('defense')})</button>
          <button type="button" role="tab" id="systems-filter-tab-edge" aria-controls="systems-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-filter="edge">Edge &amp; Build-Once (${countSystemsInCategory('edge')})</button>
          <button type="button" role="tab" id="systems-filter-tab-security" aria-controls="systems-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-filter="security">Security (${countSystemsInCategory('security')})</button>
          <button type="button" role="tab" id="systems-filter-tab-systems" aria-controls="systems-filter-panel" tabindex="-1" aria-selected="false" class="filter-btn" data-filter="systems">Systems &amp; Finance (${countSystemsInCategory('systems')})</button>
        </div>
        <p id="systems-filter-status" class="filter-status" role="status" aria-live="polite">Showing ${countSystemsInCategory('all')} of ${countSystemsInCategory('all')} systems · All</p>
        ${renderLiveAwsJwksBarHtml()}
        <div id="systems-filter-panel" role="tabpanel" aria-labelledby="systems-filter-tab-all">
          <p id="systems-filter-empty" class="filter-empty" hidden>No systems match this domain filter. Select All to see every system.</p>
          <div class="systems-grid">${renderSystemsCardsHtml(basePath)}</div>
        </div>
      </div>
    </section>`;
  }

  if (pageId === 'tooling') {
    return `<section id="tooling" class="section">
      <div class="wrap">
        <div class="section-kicker">Dogfooded Production Proof · Package-to-Value ROI Map</div>
        <h1>Built with my own tooling — and why teams adopt it.</h1>
        <p class="section-intro">Every package below maps directly to a concrete CI, cloud-cost, or multi-agent governance problem—reclaiming <strong>1,570+ eng-hrs/yr</strong> and <strong>$35K–$63K/yr</strong> for a 12-engineer team. Inspect the monorepo on <a href="${escapeHtml(PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl)}" target="_blank" rel="noopener">GitHub (Build-Once-SPA-Platform) ↗</a> or jump into individual package source directories below.</p>
        ${renderToolingAndRoiHtml()}
      </div>
    </section>`;
  }

  if (pageId === 'packages') {
    const totalPackages = readTotalPublishedPackages();

    return `<section id="packages" class="section alt">
      <div class="wrap">
        <div class="section-kicker">Live on npmjs.org &amp; GitHub · Topological Multi-Package Architecture</div>
        <h1>All <span data-live-stat="npm-total">${totalPackages}</span> Published npm Packages.</h1>
        <p class="section-intro">Every package lists the exact problem it solves plus direct links to its GitHub source directory and live npmjs.com release.</p>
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
        <p class="section-intro contact-intro">If your team ships living-room TV apps, adaptive video players, regulated web platforms, or developer delivery tooling, I&rsquo;d love to talk architecture.</p>
        <div class="cta-row">
          <a class="btn primary" href="https://www.linkedin.com/in/bradley-awodu/" target="_blank" rel="noopener">Connect on LinkedIn ↗</a>
          <a class="btn" href="${escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }))}" target="_blank" rel="noopener">1-Page Principal Brief (PDF) ↗</a>
          <a class="btn" href="https://github.com/bbcawodu" target="_blank" rel="noopener">GitHub (@bbcawodu) ↗</a>
          <a class="btn" href="https://openwebclient-workbench.web.app/" target="_blank" rel="noopener">OpenClient Workbench ↗</a>
        </div>
      </div>
    </section>`;
}
