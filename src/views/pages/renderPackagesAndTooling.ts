import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { BUILD_ONCE_ROI_ROWS, type PublishedNpmPackage } from '../../data/index.ts';
import {
  readPortfolioEcosystemState,
  selectEcosystemStats,
  selectPublishedPackages,
  selectSelfToolingStack,
} from '../../selectors/index.ts';

function formatPackageNameHtml(name: string): string {
  return escapeHtml(name).replace('/', '/<wbr>');
}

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

  const telemetryBanner = `
    <div class="jwks-bar" aria-label="Verified Ecosystem Dogfooding Telemetry">
      <div class="jwks-copy">
        <span class="sys-tag">Measured Multi-Repo Proof · Dogfooded Across 7 Public Repositories &amp; 9 Live Origins</span>
        <div class="jwks-title"><span data-live-stat="npm-total">${ecoStats.totalPublishedPackages}</span> Acyclic npm Packages · ${ecoStats.openclientCustomElementCount} Web Components · <span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> Executable Rules (<span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span>)</div>
        <div class="jwks-status">Every post-mortem (PM-001–PM-00${ecoStats.postMortemCount}) ratchets into deterministic RFC-001..00${ecoStats.activeRfcCount} CI gates, enforcing 0 circular imports, a $0/mo cloud-agnostic static hosting floor, and a $0.05–$1.50/mo zero-trust serverless security floor.</div>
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

/** Renders a single published npm package card with live version badge and breakable scope name. */
export function renderPackageCardHtml(pkg: PublishedNpmPackage, reveal = true): string {
  return `
    <article class="pkg-link-card${reveal ? ' reveal' : ''}" data-live-pkg-card="${escapeHtml(pkg.name)}">
      <div class="pkg-link-head">
        <span class="pkg-name">${formatPackageNameHtml(pkg.name)}</span>
        <span class="pkg-ver">v<span data-live-pkg-ver="${escapeHtml(pkg.name)}">${escapeHtml(pkg.version)}</span></span>
      </div>
      <span class="pkg-value" data-glossary-skip="true">${escapeHtml(pkg.valueLabel)}</span>
      <span class="pkg-desc">${escapeHtml(pkg.summary)}</span>
      <div class="pkg-actions">
        <a href="${escapeHtml(pkg.githubUrl)}" target="_blank" rel="noopener">GitHub Source ↗</a>
        <a href="${escapeHtml(pkg.npmUrl)}" target="_blank" rel="noopener">npm Registry ↗</a>
      </div>
    </article>
  `;
}

function renderPackageGrid(packages: ReadonlyArray<PublishedNpmPackage>): string {
  return packages.map((pkg) => renderPackageCardHtml(pkg, true)).join('');
}

/** Renders all published npm packages as direct clickable npmjs.com links. */
export function renderPublishedPackagesHtml(): string {
  const ecoState = readPortfolioEcosystemState();
  const buildOncePkgs = selectPublishedPackages(ecoState, 'build-once');
  const openclientPkgs = selectPublishedPackages(ecoState, 'openclient');

  return `
    <div class="pkg-group-title">@build-once-spa/* — Multi-Cloud Edge Delivery, IaC &amp; Governance (<span data-live-stat="bos-pkg-count">${buildOncePkgs.length}</span> Published Packages)</div>
    <div class="pkg-grid" data-live-pkg-grid="build-once">${renderPackageGrid(buildOncePkgs)}</div>
    <div class="pkg-group-title">@openwebclient/* — Zero-Framework Living-Room UI &amp; Streaming (<span data-live-stat="owc-pkg-count">${openclientPkgs.length}</span> Published Packages)</div>
    <div class="pkg-grid" data-live-pkg-grid="openclient">${renderPackageGrid(openclientPkgs)}</div>
  `;
}
