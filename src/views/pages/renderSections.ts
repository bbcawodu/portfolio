import { resolveStaticAssetUrl } from '@build-once-spa/runtime-base-path';
import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { PORTFOLIO_SYSTEMS, type PortfolioSystemItem } from '../../data/index.ts';
import {
  readPortfolioEcosystemState,
  selectEcosystemStats,
  selectPublishedPackages,
  type EcosystemStatsSummary,
} from '../../selectors/index.ts';
import { PORTFOLIO_ICONS } from '../shared/icons.ts';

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
  const ecoState = readPortfolioEcosystemState();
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
