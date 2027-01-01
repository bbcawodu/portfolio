import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  DEFAULT_ROUTE_PATH,
  PORTFOLIO_UPSTREAM_DEFAULTS,
} from '../../shared/config/index.ts';
import {
  PORTFOLIO_SYSTEMS,
  type PortfolioSystemItem,
  type ProjectCategory,
} from '../../shared/data/index.ts';
import {
  readPortfolioEcosystemState,
  renderEcosystemTopologyDiagramHtml,
  selectEcosystemStats,
  selectPublishedPackages,
  type EcosystemStatsSummary,
} from '../../features/ecosystem-stats/index.ts';
import { renderLiveAwsJwksBarHtml } from '../../features/jwks-probe/index.ts';
import { renderExecutiveWalkthroughHtml } from '../../components/index.ts';

function countSystemsInCategory(category: ProjectCategory): number {
  if (category === 'all') return PORTFOLIO_SYSTEMS.length;

  return PORTFOLIO_SYSTEMS.filter((item) => item.categories.includes(category)).length;
}

function renderSystemFieldsHtml(
  item: PortfolioSystemItem,
  ecoStats: EcosystemStatsSummary,
  bosPkgCount: number,
  owcPkgCount: number,
): { titleHtml: string; impactHtml: string; proofHtml: string } {
  if (item.id === 'openwebclient') {
    return {
      titleHtml: `OpenClient Component Workbench (<span data-live-stat="owc-wc-count">${ecoStats.openclientCustomElementCount}</span> Web Components)`,
      impactHtml: escapeHtml(item.impact),
      proofHtml: `625+ test files · <span data-live-stat="owc-pkg-count">${owcPkgCount}</span> published @openwebclient/* npm packages · &lt;= 240 KB TV Cap`,
    };
  }

  if (item.id === 'engineering-rfcs') {
    const latestPmId = `PM-${String(ecoStats.postMortemCount).padStart(3, '0')}`;
    const postMortemsHubUrl = `${PORTFOLIO_UPSTREAM_DEFAULTS.engineeringRfcsRepoUrl}/tree/main/docs/post-mortems`;
    return {
      titleHtml: `Engineering RFCs (RFC-001 – RFC-00<span data-live-stat="rfc-count">${ecoStats.activeRfcCount}</span>)`,
      impactHtml: `<span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> deterministic AST, AI-stub, coverage, PR/ticket-sync &amp; DAG rules`,
      proofHtml: `Pinned <span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span> manifest · <a href="${escapeHtml(postMortemsHubUrl)}" target="_blank" rel="noopener">PM-001–${escapeHtml(latestPmId)} Hub ↗</a> (<a href="${escapeHtml(postMortemsHubUrl)}/PM-010.md" target="_blank" rel="noopener">PM-010</a>, <a href="${escapeHtml(postMortemsHubUrl)}/PM-014.md" target="_blank" rel="noopener">PM-014</a>, <a href="${escapeHtml(postMortemsHubUrl)}/PM-016.md" target="_blank" rel="noopener">PM-016</a>/<a href="${escapeHtml(postMortemsHubUrl)}/PM-017.md" target="_blank" rel="noopener">PM-017</a>) · 0 circular deps`,
    };
  }

  if (item.id === 'build-once-spa') {
    return {
      titleHtml: escapeHtml(item.title),
      impactHtml: `<span data-live-stat="bos-pkg-count">${bosPkgCount}</span> @build-once-spa/* npm packages · Cloud-agnostic edge hosting ($0/mo static floor) &amp; 5-State Delivery FSM`,
      proofHtml: escapeHtml(item.proof),
    };
  }

  return {
    titleHtml: escapeHtml(item.title),
    impactHtml: escapeHtml(item.impact),
    proofHtml: escapeHtml(item.proof),
  };
}

/** Renders filterable open-source architecture & live demo cards with optional 16:9 previews. */
export function renderSystemsCardsHtml(basePath = DEFAULT_ROUTE_PATH): string {
  const ecoState = readPortfolioEcosystemState();
  const ecoStats = selectEcosystemStats(ecoState);
  const bosPkgCount = selectPublishedPackages(ecoState, 'build-once').length;
  const owcPkgCount = selectPublishedPackages(ecoState, 'openclient').length;

  return PORTFOLIO_SYSTEMS.map((item) => {
    const imgSrc = item.previewImage
      ? resolveStaticAssetUrl(item.previewImage, { basePath })
      : undefined;
    const previewHtml = imgSrc
      ? `<a class="sys-preview" href="${escapeHtml(item.liveUrl || item.repoUrl)}" aria-label="${escapeHtml(item.previewAlt || item.title)}" target="_blank" rel="noopener">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.previewAlt || item.title)}" decoding="async" loading="eager" width="960" height="540" />
        </a>`
      : '';
    const fields = renderSystemFieldsHtml(item, ecoStats, bosPkgCount, owcPkgCount);

    return `
      <article class="sys-card reveal" data-categories="${escapeHtml(item.categories.join(','))}">
        ${previewHtml}
        <span class="sys-tag">${escapeHtml(item.tag)}</span>
        <h3>${fields.titleHtml}</h3>
        <div class="sys-impact">${fields.impactHtml}</div>
        <p>${escapeHtml(item.summary)}</p>
        <div class="sys-proof">${fields.proofHtml}</div>
        <div class="chip-row">${item.stack.map((s) => `<span class="chip">${escapeHtml(s)}</span>`).join('')}</div>
        <div class="card-links">
          ${item.liveUrl ? `<a href="${escapeHtml(item.liveUrl)}" target="_blank" rel="noopener">Launch Live Demo ↗</a>` : ''}
          <a href="${escapeHtml(item.repoUrl)}" target="_blank" rel="noopener">Source &amp; Architecture ↗</a>
          ${item.secondaryUrl ? `<a href="${escapeHtml(item.secondaryUrl)}" target="_blank" rel="noopener">${escapeHtml(item.secondaryLabel || 'Companion Stack ↗')}</a>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

/** Renders the `/systems` live architecture demos, filters, and verification screen. */
export function renderSystemsPage(basePath: string): string {
  return `<section id="systems" class="section alt">
      <div class="wrap">
        <div class="section-kicker">Selected Open-Source Systems &amp; Live Production Demos</div>
        <h1>Architecture you can run right now.</h1>
        <p class="section-intro">Every system below is MIT open source, governed by executable RFCs, and verified with unit, wire-protocol, IaC policy, and headless Chromium suites. Authored in maximum-strict TypeScript; configurably governs repositories across a continuous [0, 1] typing topology from dynamic/legacy to maximum-strict across Web, Python, C#/ASP.NET, and C++.</p>
        <p class="footer-note clean-room-notice"><strong>Clean-Room Independence Notice:</strong> All open-source systems and npm packages showcased here are independent personal clean-room works authored on personal time and equipment using public specifications, unaffiliated with any current or former employer. <a href="https://github.com/bbcawodu/portfolio/blob/main/PROVENANCE.md" target="_blank" rel="noopener">PROVENANCE.md ↗</a></p>
        ${renderExecutiveWalkthroughHtml(basePath)}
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
