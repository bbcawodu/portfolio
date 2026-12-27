import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  ACTIVE_RFC_COUNT,
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  npmPackageUrl,
  ORGANIZATIONS_AND_PLATFORMS,
  PERSONA_HERO_LENSES,
  PERSONA_LENS_ORDER,
  PORTFOLIO_FACTS,
  STRUCTURAL_IMPACT_HIGHLIGHTS,
  TOTAL_PUBLISHED_PACKAGES,
  type HeroImpactMetricRow,
} from '../data/index.ts';
import { buildPortfolioHref, type PortfolioPageId } from '../router.ts';
import {
  selectEcosystemStats,
  selectPackageVersion,
  selectReleaseProvenanceLabel,
  selectTotalPublishedPackages,
  type EcosystemStatsSummary,
} from '../selectors/index.ts';
import { portfolioEcosystemStore } from '../services/ecosystemStore.ts';
import { renderGuidedTourHtml } from './renderGuidedTour.ts';

function npmLink(name: string, label = name): string {
  return `<a href="${escapeHtml(npmPackageUrl(name))}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

function npmVersionLink(name: string, prefix: string, version: string): string {
  return `<a href="${escapeHtml(npmPackageUrl(name))}" target="_blank" rel="noopener">${escapeHtml(prefix)}<span data-live-pkg-ver="${escapeHtml(name)}">${escapeHtml(version)}</span> ↗</a>`;
}

/** Renders the progressive-disclosure build provenance footer drawer. */
export function renderBuildProvenanceDrawer(basePath: string): string {
  const ecoState = portfolioEcosystemStore.getState();
  const uiKitVer = selectPackageVersion(ecoState, '@openwebclient/ui-kit');
  const govVer = selectPackageVersion(ecoState, '@build-once-spa/governance');
  const deployVer = selectPackageVersion(ecoState, '@build-once-spa/deploy-cli');
  const releaseLabel = selectReleaseProvenanceLabel(ecoState);

  return `
    <details class="provenance-drawer">
      <summary class="provenance-summary">
        <span><strong>Build Provenance</strong> · Platform-Agnostic Zero-Framework Bundle</span>
        <sbc-app-version id="portfolio-version"></sbc-app-version>
      </summary>
      <dl class="runtime-kv">
        <div><dt>Runtime Base Path</dt><dd id="rt-base-path">${escapeHtml(basePath || '/')} (${npmLink('@build-once-spa/runtime-base-path', 'npm ↗')})</dd></div>
        <div><dt>Release SHA</dt><dd id="rt-sha">${escapeHtml(releaseLabel)}</dd></div>
        <div><dt>UI Engine</dt><dd>${npmVersionLink('@openwebclient/ui-kit', '@openwebclient/ui-kit@', uiKitVer)}</dd></div>
        <div><dt>Governance &amp; Deploy CLI</dt><dd>${npmVersionLink('@build-once-spa/governance', '@build-once-spa/governance@', govVer)} · ${npmVersionLink('@build-once-spa/deploy-cli', 'deploy-cli@', deployVer)}</dd></div>
      </dl>
    </details>
  `;
}

/** Renders one hero impact metric card row with live ecosystem store spans where applicable. */
export function renderHeroImpactMetricRowHtml(
  item: HeroImpactMetricRow,
  ecoStats: EcosystemStatsSummary,
): string {
  let metricHtml = escapeHtml(item.metric);
  let detailHtml = escapeHtml(item.detail);

  if (item.label === 'Open-Source Delivery & Governance') {
    metricHtml = `<span data-live-stat="npm-total">${ecoStats.totalPublishedPackages}</span> Live npm Packages · 0 Cycles`;
    detailHtml = `Build-Once-SPA + OpenClient suites governed by <span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> executable RFC-001..00<span data-live-stat="rfc-count">${ecoStats.activeRfcCount}</span> AST, stub &amp; DAG rules.`;
  } else if (item.label === 'Executable Governance') {
    metricHtml = `<span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> Rules · <span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span>`;
    detailHtml = detailHtml
      .replace(`${EXECUTABLE_RFC_RULE_COUNT}`, `<span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span>`)
      .replace(`${ACTIVE_RFC_COUNT} versioned RFCs`, `<span data-live-stat="rfc-count">${ecoStats.activeRfcCount}</span> versioned RFCs`);
  } else {
    metricHtml = metricHtml.replace(`${TOTAL_PUBLISHED_PACKAGES}`, `<span data-live-stat="npm-total">${ecoStats.totalPublishedPackages}</span>`);
    detailHtml = detailHtml.replace(`(${escapeHtml(LATEST_RFC_MANIFEST_VERSION)})`, `(<span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span>)`);
  }

  return `
    <div class="impact-metric-row">
      <span class="impact-metric-label">${escapeHtml(item.label)}</span>
      <span class="impact-metric-val">${metricHtml}</span>
      <span class="impact-metric-detail">${detailHtml}</span>
    </div>
  `;
}

/** Renders the Overview landing page featuring deep structural impact metrics and 30-second walk-in paths. */
export function renderHomePage(basePath: string, isFile: boolean): string {
  const href = (id: PortfolioPageId) => escapeHtml(buildPortfolioHref(id, basePath, isFile));
  const briefPdfUrl = escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }));
  const ecoState = portfolioEcosystemStore.getState();
  const ecoStats = selectEcosystemStats(ecoState);
  const totalPackages = selectTotalPublishedPackages(ecoState);

  return `
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <div id="hero-lens-kicker" class="kicker"><span class="kicker-dot" aria-hidden="true"></span>Staff Software Engineer · Client Platforms &amp; Streaming</div>
          <h1 id="hero-lens-headline">I build the client platforms behind the screen.</h1>
          <p id="hero-lens-lead" class="hero-lead">Led Crunchyroll’s Samsung Tizen &amp; LG webOS Smart TV apps from 0 to 1 through launch, then unified 14+ living-room platforms serving 20M+ viewers across Funimation &amp; Crunchyroll (Sony) with build-once edge delivery and adaptive video engines.</p>
          <ul class="facts">${PORTFOLIO_FACTS.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          <div class="cta-row">
            <a id="hero-primary-cta" class="btn primary" href="${href('impact')}" data-route-id="impact">Funimation &amp; Crunchyroll Impact →</a>
            <a class="btn" href="${href('systems')}" data-route-id="systems">Live Systems &amp; Demos →</a>
            <a class="btn" href="${briefPdfUrl}" target="_blank" rel="noopener">1-Page Principal Brief (PDF) ↗</a>
            <a class="btn" href="${href('packages')}" data-route-id="packages"><span><span data-live-stat="npm-total">${totalPackages}</span> npm Packages →</span></a>
          </div>
          <div class="persona-lens-wrap" aria-label="Role framing selector">
            <span class="persona-lens-label">Viewing as:</span>
            <div class="persona-lens-strip" role="tablist" aria-label="Tailor portfolio highlights by role">
              ${PERSONA_LENS_ORDER.map((id, idx) => {
                const entry = PERSONA_HERO_LENSES[id];
                return `<button type="button" role="tab" tabindex="${idx === 0 ? '0' : '-1'}" aria-selected="${idx === 0 ? 'true' : 'false'}" class="persona-lens-pill${idx === 0 ? ' active' : ''}" data-hero-lens="${id}">${escapeHtml(entry.tabLabel)}</button>`;
              }).join('')}
            </div>
          </div>
        </div>

        <aside class="impact-panel" aria-label="Structural Engineering Impact Summary">
          <div class="impact-panel-head">
            <span id="hero-panel-left">Structural Impact &amp; Leverage</span>
            <span id="hero-panel-right">Verified Record</span>
          </div>
          <div id="hero-impact-metrics">
            ${STRUCTURAL_IMPACT_HIGHLIGHTS.map((item) => renderHeroImpactMetricRowHtml(item, ecoStats)).join('')}
          </div>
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
        ${renderGuidedTourHtml('home')}
        <div class="section-kicker">30-Second Guided Walk-In · Pick Your Path</div>
        <h2>Explore by what matters most to you.</h2>
        <div class="guide-grid">
          <a class="guide-card" href="${href('impact')}" data-route-id="impact">
            <span class="sys-tag">For Hiring Managers &amp; Engineering Leaders</span>
            <h3>Funimation &amp; Crunchyroll Impact →</h3>
            <p>9 verified production initiatives covering 0-to-1 Samsung &amp; LG Smart TV launch leadership, multi-OEM unification, and before-vs-after ROI.</p>
          </a>
          <a class="guide-card" href="${href('systems')}" data-route-id="systems">
            <span class="sys-tag">For Architects &amp; Technical Reviewers</span>
            <h3>Live Interactive Systems &amp; Demos →</h3>
            <p>Click through the Healthcare/<abbr title="Health Insurance Portability and Accountability Act — US healthcare data privacy standard">HIPAA</abbr> <abbr title="Attribute-Based Access Control — infrastructure-level tenant isolation">ABAC</abbr> Simulator, Sovereign 4-Enclave <abbr title="Full-Motion Video — frame-accurate flight-test video & sensor telemetry">FMV</abbr> Console, and Smart TV Media App.</p>
          </a>
          <a class="guide-card" href="${href('tooling')}" data-route-id="tooling">
            <span class="sys-tag">For Platform &amp; Infra Engineers</span>
            <h3>Built With My Tooling &amp; <span data-live-stat="npm-total">${totalPackages}</span> Packages →</h3>
            <p>See the cost &amp; engineering-time return (<abbr title="Return on Investment">ROI</abbr>) behind Build-Once-SPA and inspect every published npm package directly.</p>
          </a>
        </div>
      </div>
    </section>
  `;
}
