import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  BUILD_ONCE_ROI_ROWS,
  PORTFOLIO_SYSTEMS,
  type PortfolioSystemItem,
  type PublishedNpmPackage,
} from '../data/index.ts';
import {
  selectEcosystemStats,
  selectPublishedPackages,
  selectSelfToolingStack,
  type EcosystemStatsSummary,
} from '../selectors/index.ts';
import { portfolioEcosystemStore } from '../services/ecosystemStore.ts';
import { PORTFOLIO_ICONS } from './icons.ts';

/** Renders a 1-click live JWKS verification banner for the deployed Zero-Trust Security Plane. */
export function renderLiveAwsJwksBarHtml(): string {
  return `
    <div class="jwks-bar" aria-label="Live Zero-Trust Security Plane Verification">
      <div class="jwks-copy">
        <span class="sys-tag">Live Proof · Provider-Agnostic Zero-Trust Security Plane (CryptographicKmsPort)</span>
        <div class="jwks-title">Verify Deployed Hardware KMS <abbr title="Elliptic Curve Digital Signature Algorithm on P-256">ES256</abbr> Public Key (<abbr title="JSON Web Key Set">JWKS</abbr>)</div>
        <div id="aws-jwks-status" class="jwks-status" role="status" aria-live="polite">Click to fetch live <code>/.well-known/jwks.json</code> directly from the deployed zero-trust security plane ingress.</div>
      </div>
      <button id="btn-verify-aws-jwks" class="btn primary" type="button">${PORTFOLIO_ICONS.shield} Verify Live ES256 JWKS Key</button>
    </div>
  `;
}

function renderSystemFieldsHtml(
  item: PortfolioSystemItem,
  ecoStats: EcosystemStatsSummary,
  bosPkgCount: number,
): { titleHtml: string; impactHtml: string; proofHtml: string } {
  if (item.id === 'engineering-rfcs') {
    return {
      titleHtml: `Engineering RFCs (RFC-001 – RFC-00<span data-live-stat="rfc-count">${ecoStats.activeRfcCount}</span>)`,
      impactHtml: `<span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> deterministic AST, AI-stub, coverage, PR/ticket-sync &amp; DAG rules`,
      proofHtml: `Pinned <span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span> manifest · Deterministic CI hard gates · 0 circular deps`,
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
export function renderSystemsCardsHtml(basePath = '/'): string {
  const ecoState = portfolioEcosystemStore.getState();
  const ecoStats = selectEcosystemStats(ecoState);
  const bosPkgCount = selectPublishedPackages(ecoState, 'build-once').length;

  return PORTFOLIO_SYSTEMS.map((item) => {
    const imgSrc = item.previewImage
      ? resolveStaticAssetUrl(item.previewImage, { basePath })
      : undefined;
    const previewHtml = imgSrc
      ? `<a class="sys-preview" href="${escapeHtml(item.liveUrl || item.repoUrl)}" target="_blank" rel="noopener">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.previewAlt || item.title)}" decoding="async" loading="eager" width="960" height="540" />
        </a>`
      : '';
    const fields = renderSystemFieldsHtml(item, ecoStats, bosPkgCount);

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

function formatPackageNameHtml(name: string): string {
  return escapeHtml(name).replace('/', '/<wbr>');
}

/** Renders the clickable self-tooling stack cards and Build-Once before/after ROI grid. */
export function renderToolingAndRoiHtml(): string {
  const ecoState = portfolioEcosystemStore.getState();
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
  const ecoState = portfolioEcosystemStore.getState();
  const buildOncePkgs = selectPublishedPackages(ecoState, 'build-once');
  const openclientPkgs = selectPublishedPackages(ecoState, 'openclient');

  return `
    <div class="pkg-group-title">@build-once-spa/* — Multi-Cloud Edge Delivery, IaC &amp; Governance (<span data-live-stat="bos-pkg-count">${buildOncePkgs.length}</span> Published Packages)</div>
    <div class="pkg-grid" data-live-pkg-grid="build-once">${renderPackageGrid(buildOncePkgs)}</div>
    <div class="pkg-group-title">@openwebclient/* — Zero-Framework Living-Room UI &amp; Streaming (<span data-live-stat="owc-pkg-count">${openclientPkgs.length}</span> Published Packages)</div>
    <div class="pkg-grid" data-live-pkg-grid="openclient">${renderPackageGrid(openclientPkgs)}</div>
  `;
}
