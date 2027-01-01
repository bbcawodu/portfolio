import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  ACTIVE_RFC_COUNT,
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  TOTAL_PUBLISHED_PACKAGES,
} from '../../../shared/data/index.ts';
import { ROLE_PERSPECTIVES } from '../data/index.ts';
import { readPortfolioEcosystemStats, type EcosystemStatsSummary } from '../../ecosystem-stats/index.ts';

function formatLivePerspectiveHtml(
  raw: string,
  ecoStats: EcosystemStatsSummary,
): string {
  return escapeHtml(raw)
    .replace(
      `${TOTAL_PUBLISHED_PACKAGES} Packages`,
      `<span data-live-stat="npm-total">${ecoStats.totalPublishedPackages}</span> Packages`,
    )
    .replace(
      `${TOTAL_PUBLISHED_PACKAGES} published`,
      `<span data-live-stat="npm-total">${ecoStats.totalPublishedPackages}</span> published`,
    )
    .replace(
      `${OPENCLIENT_CUSTOM_ELEMENT_COUNT} zero-framework Web Components`,
      `<span data-live-stat="owc-wc-count">${ecoStats.openclientCustomElementCount}</span> zero-framework Web Components`,
    )
    .replace(
      `${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Web Components`,
      `<span data-live-stat="owc-wc-count">${ecoStats.openclientCustomElementCount}</span> Web Components`,
    )
    .replace(
      `${OPENCLIENT_CUSTOM_ELEMENT_COUNT} WCs`,
      `<span data-live-stat="owc-wc-count">${ecoStats.openclientCustomElementCount}</span> WCs`,
    )
    .replace(
      `${EXECUTABLE_RFC_RULE_COUNT} Rules`,
      `<span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> Rules`,
    )
    .replace(
      `${EXECUTABLE_RFC_RULE_COUNT} executable`,
      `<span data-live-stat="rfc-rules">${ecoStats.executableRuleCount}</span> executable`,
    )
    .replace(
      `${ACTIVE_RFC_COUNT} Executable`,
      `<span data-live-stat="rfc-count">${ecoStats.activeRfcCount}</span> Executable`,
    )
    .replace(
      `${ACTIVE_RFC_COUNT} versioned`,
      `<span data-live-stat="rfc-count">${ecoStats.activeRfcCount}</span> versioned`,
    )
    .replace(
      `(${escapeHtml(LATEST_RFC_MANIFEST_VERSION)})`,
      `(<span data-live-stat="rfc-version">${escapeHtml(ecoStats.latestManifestVersion)}</span>)`,
    );
}

/** Renders a collapsed-by-default top-of-page 6-Role Stakeholder Deep Dive disclosure with WAI-ARIA roving tabs. */
export function renderRolePerspectivesHtml(): string {
  const initialEntry = ROLE_PERSPECTIVES[0];
  if (!initialEntry) return '';
  const ecoStats = readPortfolioEcosystemStats();

  const tabsHtml = ROLE_PERSPECTIVES.map((entry, idx) => {
    const active = idx === 0;
    const id = escapeHtml(entry.id);

    return `<button type="button" role="tab" id="perspective-tab-${id}" aria-controls="perspective-panel-${id}" tabindex="${active ? '0' : '-1'}" aria-selected="${active}" class="filter-btn perspective-tab ${active ? 'active' : ''}" data-perspective-tab="${id}">${escapeHtml(entry.tabLabel)}</button>`;
  }).join('');

  const panelsHtml = ROLE_PERSPECTIVES.map((entry, idx) => {
    const active = idx === 0;
    const id = escapeHtml(entry.id);
    const bulletsHtml = entry.bullets
      .map((b) => `<li>${formatLivePerspectiveHtml(b, ecoStats)}</li>`)
      .join('');

    const metricsHtml = entry.metrics
      .map(
        (m) =>
          `<div class="perspective-metric"><span class="perspective-metric-val">${formatLivePerspectiveHtml(m.value, ecoStats)}</span><span class="perspective-metric-label">${formatLivePerspectiveHtml(m.label, ecoStats)}</span></div>`,
      )
      .join('');

    return `
      <div class="perspective-panel" id="perspective-panel-${id}" role="tabpanel" aria-labelledby="perspective-tab-${id}" data-perspective-panel="${id}" ${active ? '' : 'hidden'}>
        <div class="perspective-body">
          <div class="perspective-copy">
            <span class="sys-tag">${escapeHtml(entry.roleTitle)}</span>
            <h4>${escapeHtml(entry.headline)}</h4>
            <ul class="perspective-bullets">${bulletsHtml}</ul>
            <p class="perspective-note">${escapeHtml(entry.assumptionNote)}</p>
          </div>
          <div class="perspective-metrics" aria-label="${escapeHtml(entry.tabLabel)} key metrics">
            ${metricsHtml}
          </div>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="perspective-top-band">
      <div class="wrap">
        <details class="perspective-disclosure" id="role-perspectives" data-glossary-skip="true" aria-label="Role-Perspective Deep Dive Switcher">
          <summary class="perspective-summary">
            <span class="perspective-summary-left">
              <span class="perspective-summary-title">Stakeholder Role Deep Dive</span>
              <span id="perspective-active-role" class="perspective-role-badge">${escapeHtml(initialEntry.tabLabel)}</span>
              <span id="perspective-summary-headline" class="perspective-summary-headline">${escapeHtml(initialEntry.headline)}</span>
            </span>
            <span class="perspective-summary-chip perspective-chip-expand">Click to Expand</span>
            <span class="perspective-summary-chip perspective-chip-collapse">Click to Collapse</span>
          </summary>
          <div class="perspective-disclosure-body">
            <div class="perspective-tabs" role="tablist" aria-label="Stakeholder perspectives">
              ${tabsHtml}
            </div>
            ${panelsHtml}
          </div>
        </details>
      </div>
    </div>
  `;
}
