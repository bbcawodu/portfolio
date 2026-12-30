import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  TOTAL_PUBLISHED_PACKAGES,
  getPublishedPackageVersion,
} from '#dist/index.js';
import {
  selectEcosystemStats,
  selectPackageVersion,
  selectPublishedPackages,
  selectReleaseManifestLoaded,
  selectReleaseProvenanceLabel,
  selectSelfToolingStack,
  selectTotalPublishedPackages,
} from '#dist/features/ecosystem-stats/selectors/index.js';
import {
  createEcosystemStore,
  portfolioEcosystemStore,
} from '#dist/features/ecosystem-stats/state/ecosystemStore.js';
import { renderPortfolioHtmlAsync } from '#dist/app/index.js';

describe('ecosystemStore reactive state', () => {
  it('propagates reactive ecosystemStore updates and renders live provenance HTML', async () => {
    const store = createEcosystemStore();
    assert.equal(selectTotalPublishedPackages(store.getState()), TOTAL_PUBLISHED_PACKAGES);
    assert.equal(selectReleaseManifestLoaded(store.getState()), false);
    assert.equal(selectReleaseProvenanceLabel(store.getState()), 'loading version.json...');

    store.hydrate({ activeRfcCount: 0, executableRuleCount: 0, latestManifestVersion: '', totalPublishedPackages: 4 });
    assert.equal(selectTotalPublishedPackages(store.getState()), TOTAL_PUBLISHED_PACKAGES);
    assert.equal(selectEcosystemStats(store.getState()).executableRuleCount, EXECUTABLE_RFC_RULE_COUNT);
    assert.equal(selectEcosystemStats(store.getState()).latestManifestVersion, LATEST_RFC_MANIFEST_VERSION);
    assert.equal(
      selectPackageVersion(store.getState(), '@build-once-spa/governance'),
      getPublishedPackageVersion('@build-once-spa/governance'),
    );

    let notifications = 0;
    const unsubscribe = store.subscribe(() => {
      notifications += 1;
    });
    store.hydrate({
      activeRfcCount: 8,
      executableRuleCount: 92,
      latestManifestVersion: 'v2.99',
      totalPublishedPackages: 26,
      packageVersions: { '@build-once-spa/governance': '0.99.0', '@openwebclient/ui-kit': '0.9.0' },
      discoveredPackages: [
        {
          name: '@build-once-spa/azure-hosting',
          version: '0.1.0',
          description: 'Azure adapter.',
          npmUrl: 'https://www.npmjs.com/package/@build-once-spa/azure-hosting',
          githubUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
        },
      ],
    });
    assert.equal(notifications, 1);
    assert.ok(selectPublishedPackages(store.getState(), 'build-once').some((p) => p.name === '@build-once-spa/azure-hosting'));
    assert.equal(selectSelfToolingStack(store.getState()).find((t) => t.pkg === '@openwebclient/ui-kit')?.version, '0.9.0');

    store.setReleaseManifest({ commitSha: 'abcdef1234567890', releaseId: 'sha-abcdef12' });
    assert.equal(selectReleaseProvenanceLabel(store.getState()), 'abcdef12 · sha-abcdef12');
    unsubscribe();
    store.setReleaseManifest(null);
    assert.equal(selectReleaseProvenanceLabel(store.getState()), 'immutable build-once bundle');

    try {
      portfolioEcosystemStore.hydrate({
        activeRfcCount: 7,
        executableRuleCount: 90,
        latestManifestVersion: 'v2.50',
        totalPublishedPackages: 25,
        packageVersions: { '@build-once-spa/governance': '0.88.0' },
      });
      portfolioEcosystemStore.setReleaseManifest({ commitSha: 'deadbeef00', releaseId: 'sha-deadbeef' });
      assert.ok((await renderPortfolioHtmlAsync('/', 'tooling')).includes('deadbeef · sha-deadbeef'));
      assert.ok((await renderPortfolioHtmlAsync('/', 'packages')).includes('data-live-pkg-ver="@build-once-spa/governance">0.88.0</span>'));
    } finally {
      portfolioEcosystemStore.reset();
    }
  });
});
