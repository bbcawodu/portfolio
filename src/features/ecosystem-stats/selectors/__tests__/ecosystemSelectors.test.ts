import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SELF_TOOLING_STACK, TOTAL_PUBLISHED_PACKAGES } from '#dist/index.js';
import {
  readPortfolioEcosystemState,
  readPortfolioEcosystemStats,
  readReleaseManifestLoaded,
  readTotalPublishedPackages,
  selectEcosystemStats,
  selectLatestManifestVersion,
  selectPackageVersion,
  selectPublishedPackages,
  selectReleaseManifestLoaded,
  selectReleaseProvenanceLabel,
  selectRfcRuleCount,
  selectSelfToolingStack,
  selectTotalPublishedPackages,
} from '#dist/features/ecosystem-stats/selectors/index.js';
import {
  createInitialEcosystemState,
  portfolioEcosystemStore,
} from '#dist/features/ecosystem-stats/index.js';

describe('portfolio ecosystem selectors', () => {
  it('derives counts, fallback package versions, and release provenance labels', () => {
    const base = createInitialEcosystemState();
    assert.equal(selectTotalPublishedPackages(base), TOTAL_PUBLISHED_PACKAGES);
    assert.equal(selectReleaseManifestLoaded(base), false);
    assert.equal(selectReleaseProvenanceLabel(base), 'loading version.json...');
    assert.ok(selectPackageVersion(base, '@build-once-spa/governance').startsWith('0.'));
    assert.equal(selectPackageVersion(base, '@openwebclient/nonexistent'), 'latest');
    assert.equal(selectSelfToolingStack(base).length, SELF_TOOLING_STACK.length);
    assert.equal(SELF_TOOLING_STACK.length, 7);

    const hydrated = {
      ...base,
      isLiveHydrated: true,
      activeRfcCount: 8,
      executableRuleCount: 95,
      latestManifestVersion: 'v2.99',
      totalPublishedPackages: 26,
      packageVersions: { '@build-once-spa/governance': '0.99.0' },
      releaseManifest: { commitSha: 'abcdef123456', releaseId: 'sha-abcdef12' },
      releaseManifestLoaded: true,
    };
    const stats = selectEcosystemStats(hydrated);
    assert.equal(stats.isLiveHydrated, true);
    assert.equal(selectRfcRuleCount(hydrated), 95);
    assert.equal(selectLatestManifestVersion(hydrated), 'v2.99');
    assert.equal(selectReleaseManifestLoaded(hydrated), true);
    assert.equal(selectReleaseProvenanceLabel(hydrated), 'abcdef12 · sha-abcdef12');
    assert.equal(selectPackageVersion(hydrated, '@build-once-spa/governance'), '0.99.0');
    assert.ok(selectPublishedPackages(hydrated, 'build-once').length > 0);
  });

  it('exposes root store helper selectors cleanly', () => {
    assert.equal(readPortfolioEcosystemState(), portfolioEcosystemStore.getState());
    assert.equal(readPortfolioEcosystemStats().activeRfcCount, 7);
    assert.equal(readReleaseManifestLoaded(), false);
    assert.equal(readTotalPublishedPackages(), TOTAL_PUBLISHED_PACKAGES);
  });
});
