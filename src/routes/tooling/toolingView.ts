import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { BUILD_ONCE_ROI_ROWS } from '../../shared/data/index.ts';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../../shared/config/index.ts';
import {
  formatPackageNameHtml,
  readPortfolioEcosystemState,
  selectEcosystemStats,
  selectSelfToolingStack,
} from '../../features/ecosystem-stats/index.ts';

/** Renders the clickable self-tooling stack cards and Build-Once before/after ROI grid. */
export function renderToolingAndRoiHtml(): string {
  const ecoState = readPortfolioEcosystemState();
  const ecoStats = selectEcosystemStats(ecoState);
  const toolingStack = selectSelfToolingStack(ecoState);

  const stackCards = toolingStack.map((t) => {
    const npmLink = t.npmUrl
      ? `<a href="${escapeHtml(t.npmUrl)}" target="_blank" rel="noopener">npm v<span data-live-pkg-ver="${escapeHtml(t.pkg)}">${escapeHtml(t.version)}</span> ↗</a>`
      : '';
    return `
      <article class="tool-card reveal">
        <span class="sys-tag">${escapeHtml(t.valueLabel)}</span>
        <div class="tool-pkg">${formatPackageNameHtml(t.pkg)}</div>
        <p class="tool-card-role">${escapeHtml(t.role)}</p>
        <div class="pkg-actions">
          <a href="${escapeHtml(t.repoUrl)}" target="_blank" rel="noopener">GitHub Source ↗</a>
          ${npmLink}
        </div>
      </article>
    `;
  }).join('');

  const roiRows = BUILD_ONCE_ROI_ROWS.map((row) => {
    const pkgPills = row.deliveredBy
      .map((ref) => {
        const npmAnchor = ref.npmUrl
          ? `<a class="roi-pkg-sub" href="${escapeHtml(ref.npmUrl)}" target="_blank" rel="noopener" aria-label="${escapeHtml(ref.name)} on npm">npm</a>`
          : '';
        return `<span class="roi-pkg-pill"><a href="${escapeHtml(ref.githubUrl)}" target="_blank" rel="noopener" title="View ${escapeHtml(ref.name)} on GitHub">${escapeHtml(ref.name)} ↗</a>${npmAnchor}</span>`;
      })
      .join('');

    return `
      <div class="roi-row reveal">
        <div>
          <strong>${escapeHtml(row.problem)}</strong>
          <span class="roi-label">Delivered By (GitHub &amp; npm)</span>
          <div class="roi-pkg-list">${pkgPills}</div>
        </div>
        <div><span class="roi-label">Before</span>${escapeHtml(row.beforeCost)}</div>
        <div><span class="roi-label">After My Tooling</span>${escapeHtml(row.afterCost)}</div>
        <div><span class="roi-label">Annual Impact</span><span class="roi-save">${escapeHtml(row.annualSavings)}</span><br/><small>${escapeHtml(row.timeSaved)}</small></div>
      </div>
    `;
  }).join('');

  const latestPmId = `PM-${String(ecoStats.postMortemCount).padStart(3, '0')}`;
  const rfcsRepoUrl = PORTFOLIO_UPSTREAM_DEFAULTS.engineeringRfcsRepoUrl;
  const postMortemsHubUrl = `${rfcsRepoUrl}/tree/main/docs/post-mortems`;
  const postMortemsBlobBaseUrl = `${rfcsRepoUrl}/blob/main/docs/post-mortems`;
  const caseStudyPdfUrl = `${rfcsRepoUrl}/blob/main/docs/case-studies/CS-001-parallel-agentic-dag-velocity-quality-inflection.pdf`;
  const pmHighlightLink = (label: string, file: string): string =>
    `<a href="${escapeHtml(`${postMortemsBlobBaseUrl}/${file}`)}" target="_blank" rel="noopener">${label}</a>`;

  const telemetryBanner = `
    <div class="jwks-bar" aria-label="Verified Ecosystem Dogfooding Telemetry">
      <div class="jwks-copy">
        <span class="sys-tag">Measured Multi-Repo Proof · Dogfooded Across 7 Public Repositories &amp; 9 Live Origins</span>
        <div class="jwks-title"><span data-live-stat="npm-total">${ecoStats.totalPublishedPackages}</span> Acyclic npm Packages · <span data-live-stat="owc-wc-count">${ecoStats.openclientCustomElementCount}</span> Web Components · <span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> Executable Rules (<span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span>)</div>
        <div class="jwks-status">Every post-mortem (<a href="${escapeHtml(postMortemsHubUrl)}" target="_blank" rel="noopener">PM-001–${escapeHtml(latestPmId)} Hub ↗</a>; <a href="${escapeHtml(caseStudyPdfUrl)}" target="_blank" rel="noopener">CS-001 Case Study PDF ↗</a>; highlights: ${pmHighlightLink('PM-010', 'PM-010-recurring-missing-visual-evidence-dependency-bumps.md')}, ${pmHighlightLink('PM-014', 'PM-014-intuition-to-mechanical-enforcement-loop.md')}, ${pmHighlightLink('PM-016', 'PM-016-abstraction-tangling-and-zombie-deprecations.md')}/${pmHighlightLink('PM-017', 'PM-017-transitive-surface-impact-and-precommit-parity.md')}) ratchets into deterministic RFC-001..00${ecoStats.activeRfcCount} CI gates, enforcing 0 circular imports, a $0/mo cloud-agnostic static hosting floor, and a $0.05–$1.50/mo zero-trust serverless security floor.</div>
      </div>
    </div>
  `;

  return `
    ${telemetryBanner}
    <div class="pkg-group-title">Powering This Live Site — Package Value &amp; Source (${toolingStack.length} Active Packages)</div>
    <div class="tooling-grid">${stackCards}</div>
    <div class="pkg-group-title">Problem → Package → Measured ROI (12-Engineer Team Baseline)</div>
    <div class="roi-grid">${roiRows}</div>
  `;
}

/** Renders the `/tooling` dogfooded tooling ROI and telemetry screen. */
export function renderToolingPage(): string {
  return `<section id="tooling" class="section">
      <div class="wrap">
        <div class="section-kicker">Dogfooded Production Proof · Package-to-Value ROI Map</div>
        <h1>Built with my own tooling — and why teams adopt it.</h1>
        <p class="section-intro">Every package below maps directly to a concrete CI, cloud-cost, or multi-agent governance problem—reclaiming <strong>1,570+ eng-hrs/yr</strong> and <strong>$35K–$63K/yr</strong> for a 12-engineer team. Inspect the monorepo on <a href="${escapeHtml(PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl)}" target="_blank" rel="noopener">GitHub (Build-Once-SPA-Platform) ↗</a> or jump into individual package source directories below.</p>
        ${renderToolingAndRoiHtml()}
      </div>
    </section>`;
}
