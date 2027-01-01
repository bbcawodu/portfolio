import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import { DEFAULT_ROUTE_PATH } from '../../../shared/config/index.ts';
import { npmPackageUrl } from '../../../shared/data/index.ts';
import {
  readPortfolioEcosystemState,
  selectPackageVersion,
  selectReleaseProvenanceLabel,
} from '../selectors/index.ts';

function npmLink(name: string, label = name): string {
  return `<a href="${escapeHtml(npmPackageUrl(name))}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`;
}

function npmVersionLink(name: string, prefix: string, version: string): string {
  return `<a href="${escapeHtml(npmPackageUrl(name))}" target="_blank" rel="noopener">${escapeHtml(prefix)}<span data-live-pkg-ver="${escapeHtml(name)}">${escapeHtml(version)}</span> ↗</a>`;
}

/** Renders the progressive-disclosure build provenance footer drawer. */
export function renderBuildProvenanceDrawer(basePath: string): string {
  const ecoState = readPortfolioEcosystemState();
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
        <div><dt>Runtime Base Path</dt><dd id="rt-base-path">${escapeHtml(basePath || DEFAULT_ROUTE_PATH)} (${npmLink('@build-once-spa/runtime-base-path', 'npm ↗')})</dd></div>
        <div><dt>Release SHA</dt><dd id="rt-sha">${escapeHtml(releaseLabel)}</dd></div>
        <div><dt>UI Engine</dt><dd>${npmVersionLink('@openwebclient/ui-kit', '@openwebclient/ui-kit@', uiKitVer)}</dd></div>
        <div><dt>Governance &amp; Deploy CLI</dt><dd>${npmVersionLink('@build-once-spa/governance', '@build-once-spa/governance@', govVer)} · ${npmVersionLink('@build-once-spa/deploy-cli', 'deploy-cli@', deployVer)}</dd></div>
      </dl>
    </details>
  `;
}
