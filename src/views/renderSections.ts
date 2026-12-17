import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  BUILD_ONCE_PACKAGE_COUNT,
  BUILD_ONCE_PACKAGES,
  BUILD_ONCE_ROI_ROWS,
  OPENCLIENT_PACKAGE_COUNT,
  OPENCLIENT_PACKAGES,
  PORTFOLIO_SYSTEMS,
  PRIOR_CAREER_ROLES,
  SELF_TOOLING_STACK,
  SKILL_GROUPS,
  STREAMING_CAREER_DELIVERABLES,
  type PublishedNpmPackage,
} from '../data/index.ts';
import { PORTFOLIO_ICONS, renderSkillIconSvg } from './icons.ts';

/** Renders a 1-click live AWS KMS JWKS verification banner for the deployed Node.js 24 Security Plane. */
export function renderLiveAwsJwksBarHtml(): string {
  return `
    <div class="jwks-bar" aria-label="Live AWS Security Plane Verification">
      <div class="jwks-copy">
        <span class="sys-tag">Live AWS Proof · Node.js 24 ARM64 (us-east-1)</span>
        <div class="jwks-title">Verify Deployed AWS KMS <abbr title="Elliptic Curve Digital Signature Algorithm on P-256">ES256</abbr> Public Key (<abbr title="JSON Web Key Set">JWKS</abbr>)</div>
        <div id="aws-jwks-status" class="jwks-status" role="status" aria-live="polite">Click to fetch live <code>/.well-known/jwks.json</code> directly from deployed AWS API Gateway.</div>
      </div>
      <button id="btn-verify-aws-jwks" class="btn primary" type="button">${PORTFOLIO_ICONS.shield} Verify Live AWS KMS Key</button>
    </div>
  `;
}

/** Renders filterable open-source architecture & live demo cards with optional 16:9 previews. */
export function renderSystemsCardsHtml(basePath = '/'): string {
  return PORTFOLIO_SYSTEMS.map((item) => {
    const imgSrc = item.previewImage
      ? resolveStaticAssetUrl(item.previewImage, { basePath })
      : undefined;
    const previewHtml = imgSrc
      ? `<a class="sys-preview" href="${escapeHtml(item.liveUrl || item.repoUrl)}" target="_blank" rel="noopener">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.previewAlt || item.title)}" loading="lazy" width="960" height="540" />
        </a>`
      : '';

    return `
      <article class="sys-card reveal" data-categories="${escapeHtml(item.categories.join(','))}">
        ${previewHtml}
        <span class="sys-tag">${escapeHtml(item.tag)}</span>
        <h3>${escapeHtml(item.title)}</h3>
        <div class="sys-impact">${escapeHtml(item.impact)}</div>
        <p>${escapeHtml(item.summary)}</p>
        <div class="sys-proof">${escapeHtml(item.proof)}</div>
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

/** Renders the clickable self-tooling stack cards and Build-Once before/after ROI grid. */
export function renderToolingAndRoiHtml(): string {
  const stackCards = SELF_TOOLING_STACK.map((t) => {
    const npmLink = t.npmUrl
      ? `<a href="${escapeHtml(t.npmUrl)}" target="_blank" rel="noopener">npm v${escapeHtml(t.version)} ↗</a>`
      : '';
    return `
      <article class="tool-card reveal">
        <span class="sys-tag">${escapeHtml(t.valueLabel)}</span>
        <div class="tool-pkg">${escapeHtml(t.pkg)}</div>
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

  return `
    <div class="pkg-group-title">Powering This Live Site — Package Value &amp; Source (${SELF_TOOLING_STACK.length} Active Packages)</div>
    <div class="tooling-grid">${stackCards}</div>
    <div class="pkg-group-title">Problem → Package → Measured ROI (12-Engineer Team Baseline)</div>
    <div class="roi-grid">${roiRows}</div>
  `;
}

function renderPackageGrid(packages: ReadonlyArray<PublishedNpmPackage>): string {
  return packages
    .map(
      (pkg) => `
        <article class="pkg-link-card reveal">
          <div class="pkg-link-head">
            <span class="pkg-name">${escapeHtml(pkg.name)}</span>
            <span class="pkg-ver">v${escapeHtml(pkg.version)}</span>
          </div>
          <span class="pkg-value">${escapeHtml(pkg.valueLabel)}</span>
          <span class="pkg-desc">${escapeHtml(pkg.summary)}</span>
          <div class="pkg-actions">
            <a href="${escapeHtml(pkg.githubUrl)}" target="_blank" rel="noopener">GitHub Source ↗</a>
            <a href="${escapeHtml(pkg.npmUrl)}" target="_blank" rel="noopener">npm Registry ↗</a>
          </div>
        </article>
      `,
    )
    .join('');
}

/** Renders all published npm packages as direct clickable npmjs.com links. */
export function renderPublishedPackagesHtml(): string {
  return `
    <div class="pkg-group-title">@build-once-spa/* — Edge Delivery, AWS CDK &amp; Governance (${BUILD_ONCE_PACKAGE_COUNT} Published Packages)</div>
    <div class="pkg-grid">${renderPackageGrid(BUILD_ONCE_PACKAGES)}</div>
    <div class="pkg-group-title">@openwebclient/* — Zero-Framework Living-Room UI &amp; Streaming (${OPENCLIENT_PACKAGE_COUNT} Published Packages)</div>
    <div class="pkg-grid">${renderPackageGrid(OPENCLIENT_PACKAGES)}</div>
  `;
}

/** Renders Funimation & Crunchyroll deliverables with explicit before-vs-after cost & time impact. */
export function renderCareerDeliverablesHtml(): string {
  const deliverables = STREAMING_CAREER_DELIVERABLES.map((d) => {
    const coKey = d.company.startsWith('Crunchyroll') ? 'crunchyroll' : 'funimation';
    return `
      <article class="deliv-card reveal" data-company="${coKey}">
        <div class="deliv-top">
          <span class="deliv-co">${escapeHtml(d.company)} · ${escapeHtml(d.role)} (${escapeHtml(d.period)})</span>
          <span class="deliv-scope">${escapeHtml(d.evidenceScope)}</span>
        </div>
        <h3>${escapeHtml(d.title)}</h3>
        <p class="deliv-desc">${escapeHtml(d.whatIDelivered)}</p>
        <div class="ba-grid">
          <div class="ba-box"><span class="ba-label">Before</span>${escapeHtml(d.beforeState)}</div>
          <div class="ba-box"><span class="ba-label">After My Delivery</span>${escapeHtml(d.afterState)}</div>
          <div class="ba-box impact"><span class="ba-label">Cost &amp; Time Impact</span><strong>${escapeHtml(d.costAndTimeImpact)}</strong></div>
        </div>
      </article>
    `;
  }).join('');

  const prior = PRIOR_CAREER_ROLES.map(
    (r) => `
      <div class="prior-card reveal">
        <span class="exp-meta">${escapeHtml(r.period)} · ${escapeHtml(r.org)}</span>
        <h4>${escapeHtml(r.role)}</h4>
        <span class="deliv-scope">${escapeHtml(r.scope)}</span>
        <p>${escapeHtml(r.summary)}</p>
      </div>
    `,
  ).join('');

  return `<div class="deliverables-grid">${deliverables}</div><div class="prior-grid">${prior}</div>`;
}

/** Renders the core-highlighted inline skill matrix with monochrome SVG icons. */
export function renderSkillGroupsHtml(): string {
  return SKILL_GROUPS.map(
    (g) => `
      <div class="skill-group reveal">
        <h3>${renderSkillIconSvg(g.icon)}<span>${escapeHtml(g.title)}</span></h3>
        <ul>${g.items.map((it) => `<li class="${it.core ? 'core' : ''}">${escapeHtml(it.label)}</li>`).join('')}</ul>
      </div>
    `,
  ).join('');
}
