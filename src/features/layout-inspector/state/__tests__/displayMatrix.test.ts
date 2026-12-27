import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  DISPLAY_LAYOUT_MATRIX,
  containerWidthToScale,
  isDisplayLayoutMode,
  parseLayoutQueryFlags,
  resolveDisplayLayout,
  sampleContinuousScaleSteps,
  scaleToContainerWidth,
} from '#dist/features/layout-inspector/state/displayMatrix.js';

describe('displayMatrix state resolver', () => {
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
});
