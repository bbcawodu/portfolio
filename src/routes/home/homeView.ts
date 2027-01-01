import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  ORGANIZATIONS_AND_PLATFORMS,
  PORTFOLIO_FACTS,
  STRUCTURAL_IMPACT_HIGHLIGHTS,
} from '../../shared/data/index.ts';
import { resolveRoutePathHref } from '../../shared/utils/index.ts';
import {
  readPortfolioEcosystemState,
  readPortfolioEcosystemStats,
  selectTotalPublishedPackages,
} from '../../features/ecosystem-stats/index.ts';
import {
  PERSONA_HERO_LENSES,
  PERSONA_LENS_ORDER,
  renderHeroImpactMetricRowHtml,
} from '../../features/persona-lens/index.ts';

/** Renders the Overview landing page featuring deep structural impact metrics and 30-second walk-in paths. */
export function renderHomePage(basePath: string, isFile: boolean): string {
  const href = (path: string) => escapeHtml(resolveRoutePathHref(path, basePath, isFile));
  const briefPdfUrl = escapeHtml(resolveStaticAssetUrl('bradley-awodu-principal-brief.pdf', { basePath }));
  const ecoState = readPortfolioEcosystemState();
  const ecoStats = readPortfolioEcosystemStats();
  const totalPackages = selectTotalPublishedPackages(ecoState);

  return `
    <section class="hero">
      <div class="wrap hero-lens-bar">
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
      <div class="wrap hero-grid">
        <div>
          <div id="hero-lens-kicker" class="kicker"><span class="kicker-dot" aria-hidden="true"></span>Staff Software Engineer · Client Platforms &amp; Streaming</div>
          <h1 id="hero-lens-headline">I build the client platforms behind the screen.</h1>
          <p id="hero-lens-lead" class="hero-lead">Led Crunchyroll’s Samsung Tizen &amp; LG webOS Smart TV apps from 0 to 1 through launch, then unified 14+ living-room platforms serving 20M+ viewers across Funimation &amp; Crunchyroll (Sony) with build-once edge delivery and adaptive video engines.</p>
          <ul class="facts">${PORTFOLIO_FACTS.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
          <div class="cta-row">
            <a id="hero-primary-cta" class="btn primary" href="${href('/impact')}" data-route-id="impact">Funimation &amp; Crunchyroll Impact →</a>
            <a class="btn" href="${href('/systems')}" data-route-id="systems">Live Systems &amp; Demos →</a>
            <a class="btn" href="${briefPdfUrl}" target="_blank" rel="noopener">1-Page Principal Brief (PDF) ↗</a>
            <a class="btn" href="${href('/packages')}" data-route-id="packages"><span><span data-live-stat="npm-total">${totalPackages}</span> npm Packages →</span></a>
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
          <div class="impact-footnote">Audit footnote: corroborated by multi-year multi-repo production delivery across Smart TV, web, and platform systems (Funimation &amp; Crunchyroll).</div>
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
          <a class="guide-card" href="${href('/impact')}" data-route-id="impact">
            <span class="sys-tag">For Hiring Managers &amp; Engineering Leaders</span>
            <h3>Funimation &amp; Crunchyroll Impact →</h3>
            <p>9 verified production initiatives covering 0-to-1 Samsung &amp; LG Smart TV launch leadership, multi-OEM unification, and before-vs-after ROI.</p>
          </a>
          <a class="guide-card" href="${href('/systems')}" data-route-id="systems">
            <span class="sys-tag">For Architects &amp; Technical Reviewers</span>
            <h3>Live Interactive Systems &amp; Demos →</h3>
            <p>Click through the OpenClient Component Workbench &amp; Media Composer (cloud-backed <abbr title="Over-The-Top — internet-delivered streaming media">OTT</abbr> + Jellyfin <abbr title="Dependency Injection — swappable backend adapters">DI</abbr>), Healthcare/<abbr title="Health Insurance Portability and Accountability Act — US healthcare data privacy standard">HIPAA</abbr> <abbr title="Attribute-Based Access Control — infrastructure-level tenant isolation">ABAC</abbr> Simulator, and Sovereign 4-Enclave <abbr title="Full-Motion Video — frame-accurate flight-test video & sensor telemetry">FMV</abbr> Console.</p>
          </a>
          <a class="guide-card" href="${href('/tooling')}" data-route-id="tooling">
            <span class="sys-tag">For Platform &amp; Infra Engineers</span>
            <h3>Built With My Tooling &amp; <span data-live-stat="npm-total">${totalPackages}</span> Packages →</h3>
            <p>See the cost &amp; engineering-time return (<abbr title="Return on Investment">ROI</abbr>) behind Build-Once-SPA and inspect every published npm package directly.</p>
          </a>
        </div>
      </div>
    </section>
  `;
}
