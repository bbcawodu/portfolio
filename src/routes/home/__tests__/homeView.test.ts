import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { STRUCTURAL_IMPACT_HIGHLIGHTS } from '#dist/index.js';
import { readPortfolioEcosystemStats } from '#dist/features/ecosystem-stats/selectors/index.js';
import { renderHeroImpactMetricRowHtml } from '#dist/features/persona-lens/index.js';
import { renderHomePage } from '#dist/routes/home/index.js';

describe('renderHomePage', () => {
  it('renders hero overview, SMART TV claims, guided tour bar, lens pills, and metric rows', () => {
    const homeHtml = renderHomePage('/', false);
    assert.ok(homeHtml.includes('0-to-1') && homeHtml.includes('Samsung Tizen') && homeHtml.includes('LG webOS'));
    assert.ok(homeHtml.includes('High-Reliability Telemetry') && homeHtml.includes('launch-day DRM/CORS incident mitigation'));
    assert.ok(!/95%\s+(?:crash-free|error-free)/i.test(homeHtml));
    assert.ok(!/4,224\s+production\s+commits/i.test(homeHtml));
    assert.ok(!homeHtml.includes('id="guided-tour-bar"') && homeHtml.includes('data-hero-lens="researcher"'));
    assert.ok(homeHtml.includes('bradley-awodu-principal-brief.pdf'));
    assert.ok(homeHtml.includes('<span><span data-live-stat="npm-total">'));
    const workbenchIdx = homeHtml.indexOf('OpenClient Component Workbench &amp; Media Composer');
    const hipaaIdx = homeHtml.indexOf('ABAC</abbr> Simulator');
    const fmvIdx = homeHtml.indexOf('Sovereign 4-Enclave');
    assert.ok(workbenchIdx > 0 && hipaaIdx > workbenchIdx && fmvIdx > hipaaIdx);

    const ecoStats = readPortfolioEcosystemStats();
    const rowHtml = STRUCTURAL_IMPACT_HIGHLIGHTS.map((item) => renderHeroImpactMetricRowHtml(item, ecoStats)).join('');
    assert.ok(rowHtml.includes('data-live-stat="npm-total"'));
    assert.ok(rowHtml.includes('data-live-stat="rfc-rules"'));
    assert.ok(rowHtml.includes('data-live-stat="rfc-count"'));

    const govRowHtml = renderHeroImpactMetricRowHtml(
      {
        label: 'Executable Governance',
        metric: `${ecoStats.executableRuleCount} Rules`,
        detail: `${ecoStats.executableRuleCount} across ${ecoStats.activeRfcCount} versioned RFCs`,
      },
      ecoStats,
    );
    assert.ok(govRowHtml.includes('data-live-stat="rfc-version"'));
  });
});
