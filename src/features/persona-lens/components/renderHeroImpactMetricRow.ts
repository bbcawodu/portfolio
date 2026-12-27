import { escapeHtml } from '@openwebclient/ui-kit/dom-utils';
import {
  ACTIVE_RFC_COUNT,
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  TOTAL_PUBLISHED_PACKAGES,
} from '../../../shared/data/index.ts';
import type { EcosystemStatsSummary } from '../../ecosystem-stats/index.ts';
import type { HeroImpactMetricRow } from '../data/index.ts';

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
