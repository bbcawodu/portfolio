import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  EXECUTABLE_RFC_RULE_COUNT,
  LATEST_RFC_MANIFEST_VERSION,
  TOTAL_PUBLISHED_PACKAGES,
  getPublishedPackageVersion,
} from '../../../dist-lib/data/index.js';
import {
  selectEcosystemStats,
  selectPackageVersion,
  selectPublishedPackages,
  selectReleaseManifestLoaded,
  selectReleaseProvenanceLabel,
  selectSelfToolingStack,
  selectTotalPublishedPackages,
} from '../../../dist-lib/selectors/index.js';
import {
  DISPLAY_LAYOUT_MATRIX,
  containerWidthToScale,
  createEcosystemStore,
  isDisplayLayoutMode,
  parseLayoutQueryFlags,
  portfolioEcosystemStore,
  resolveDisplayLayout,
  resolveInitialPersonaLens,
  sampleContinuousScaleSteps,
  scaleToContainerWidth,
} from '../../../dist-lib/state/index.js';
import { renderPortfolioHtml } from '../../../dist-lib/views/index.js';

describe('portfolio ecosystem store, Display Matrix & persona lens state', () => {
  it('propagates reactive ecosystemStore updates and renders live provenance HTML', () => {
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
      assert.ok(renderPortfolioHtml('/', 'tooling').includes('deadbeef · sha-deadbeef'));
      assert.ok(renderPortfolioHtml('/', 'packages').includes('data-live-pkg-ver="@build-once-spa/governance">0.88.0</span>'));
    } finally {
      portfolioEcosystemStore.reset();
    }
  });

  it('[SPEC-LAY-001] resolves every Display Matrix row, clamp, strictBinding toggle, query override, and 0..1 scale', () => {
    const desktopCtx = { clientClass: 'desktop', inputMode: 'pointer' } as const;
    const tvCtx = { clientClass: 'tv', inputMode: 'dpad' } as const;
    const consoleCtx = { clientClass: 'console', inputMode: 'dpad' } as const;

    assert.equal(Object.keys(DISPLAY_LAYOUT_MATRIX).length, 6);
    assert.equal(isDisplayLayoutMode('mobile-compact'), true);
    assert.equal(isDisplayLayoutMode('bogus-mode'), false);

    const tv10ft = resolveDisplayLayout(tvCtx, { width: 1920, height: 1080 });
    assert.equal(tv10ft.mode, 'tv-10ft');
    assert.equal(tv10ft.navChrome, 'collapsed-rail');
    assert.equal(tv10ft.gridColumns, 4);
    assert.equal(tv10ft.minHitTargetPx, 48);
    assert.equal(tv10ft.strictBinding, true);

    const tvCompact = resolveDisplayLayout(consoleCtx, { width: 960, height: 540 });
    assert.equal(tvCompact.mode, 'tv-compact');
    assert.equal(tvCompact.gridColumns, 3);

    const mobile = resolveDisplayLayout(desktopCtx, { width: 390, height: 844 });
    assert.equal(mobile.mode, 'mobile-compact');
    assert.equal(mobile.navChrome, 'bottom-bar');
    assert.equal(mobile.diagramMode, 'stacked');

    const tablet = resolveDisplayLayout(desktopCtx, { width: 768, height: 1024 });
    assert.equal(tablet.mode, 'tablet-split');
    assert.equal(tablet.navChrome, 'top-bar-drawer');

    const stdDesktop = resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 });
    assert.equal(stdDesktop.mode, 'desktop-standard');
    assert.equal(stdDesktop.navChrome, 'top-bar');

    const wideDesktop = resolveDisplayLayout(desktopCtx, { width: 1440, height: 900 });
    assert.equal(wideDesktop.mode, 'desktop-wide');
    assert.equal(wideDesktop.gridColumns, 4);

    assert.equal(resolveDisplayLayout(desktopCtx, { width: 1280, height: 480 }).heroDensity, 'compact');
    assert.equal(
      resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
        strictBinding: true,
        overrideMode: 'mobile-compact',
        querySearch: '?layout=tablet-split',
      }).mode,
      'desktop-standard',
    );
    assert.equal(
      resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, 'mobile-compact').navChrome,
      'bottom-bar',
    );
    assert.equal(
      resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, {
        strictBinding: false,
        overrideMode: 'tablet-split',
        querySearch: '?layout=mobile-compact',
      }).mode,
      'tablet-split',
    );
    assert.equal(
      resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, { querySearch: '?layout=auto' }).strictBinding,
      true,
    );

    assert.equal(scaleToContainerWidth(0), 320);
    assert.equal(scaleToContainerWidth(0.5), 1120);
    assert.equal(scaleToContainerWidth(1), 1920);
    assert.equal(containerWidthToScale(320), 0);
    assert.equal(containerWidthToScale(1120), 0.5);
    assert.equal(containerWidthToScale(1920), 1);

    const steps = sampleContinuousScaleSteps(9);
    assert.equal(steps.length, 9);
    assert.equal(steps[0], 0);
    assert.equal(steps[8], 1);

    const parsedScale = parseLayoutQueryFlags('?strictLayout=false&layoutScale=0.15');
    assert.equal(parsedScale.strictBinding, false);
    assert.equal(parsedScale.overrideScale, 0.15);
    assert.equal(
      resolveDisplayLayout(desktopCtx, { width: 1280, height: 720 }, { querySearch: '?layoutScale=0.15' }).width,
      560,
    );
    assert.equal(
      resolveDisplayLayout(
        { clientClass: 'mobile', inputMode: 'touch' },
        { width: 1280, height: 720 },
        { strictBinding: false, overrideDimensions: { width: 667, height: 375 } },
      ).mode,
      'tablet-split',
    );
  });

  it('resolves persona lens priority from explicit query string cleanly', () => {
    assert.equal(resolveInitialPersonaLens('?lens=cto'), 'executive');
    assert.equal(resolveInitialPersonaLens('?persona=founder-ceo'), 'founder');
    assert.equal(resolveInitialPersonaLens('?lens=nonexistent'), 'default');
  });
});
