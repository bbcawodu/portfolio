import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';
import { renderPortfolioHtml } from '#dist/app/appRender.js';
import { clearRouteRendererCache } from '#dist/app/appRoutesRender.js';
import { bindShellChrome } from '#dist/app/controllers/index.js';
import { createRoutePageRenderer } from '#dist/app/routePageRenderer.js';
import { createPortfolioRouter } from '#dist/app/router/index.js';
import { portfolioEcosystemStore } from '#dist/features/ecosystem-stats/index.js';
import { bindContainerDisplayMatrix } from '#dist/features/layout-inspector/index.js';

class MutableIdElement extends FakeElement {
  override get id(): string {
    return super.id;
  }

  override set id(value: string) {
    this.setAttribute('id', value);
  }
}

async function waitForCondition(predicate: () => boolean, timeoutMs = 1000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error('Timed out waiting for async route render');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

describe('createRoutePageRenderer provenance hydration', () => {
  it('preserves #rt-sha when loadVersion() resolves before an async /systems chunk finishes', async () => {
    const { rootEl, docEl, restore } = installFakeBrowserGlobals('https://bradleyawodu.com/systems');
    const headEl = new MutableIdElement('head');
    docEl.appendChild(headEl);
    Reflect.set(globalThis.document, 'head', headEl);
    Reflect.set(globalThis.document, 'title', '');
    Reflect.set(globalThis.document, 'getElementById', (id: string) => docEl.querySelector(`#${id}`));
    Reflect.set(globalThis.document, 'createElement', (tag: string) => new MutableIdElement(tag));

    clearRouteRendererCache();
    portfolioEcosystemStore.reset();

    const router = createPortfolioRouter();
    const displayMatrix = bindContainerDisplayMatrix(rootEl, {
      isTouch: false,
      isTv: false,
      viewportWidth: 1440,
      viewportHeight: 900,
    });
    rootEl.innerHTML = renderPortfolioHtml(router.basePath, 'systems', false, false);
    const shellChrome = bindShellChrome(rootEl, displayMatrix, () => {}, router.basePath, false);

    let versionCalls = 0;
    let cachedManifest: Promise<{ commitSha: string; releaseId: string } | null> | null = null;
    const loadVersion = () => {
      if (!cachedManifest) {
        versionCalls += 1;
        cachedManifest = Promise.resolve({ commitSha: 'cafe123456', releaseId: 'sha-cafe1234' });
      }
      return cachedManifest;
    };

    const renderer = createRoutePageRenderer({
      rootEl,
      router,
      basePath: router.basePath,
      isHashRouting: false,
      loadVersion,
      displayMatrix,
      navigateToPage: () => {},
      shellChrome,
    });

    try {
      renderer.renderPage('systems');
      const manifest = await loadVersion();
      portfolioEcosystemStore.setReleaseManifest(manifest);

      await waitForCondition(() => rootEl.innerHTML.includes('id="systems-filter-panel"'));
      assert.ok(
        rootEl.innerHTML.includes('id="rt-sha">cafe1234 · sha-cafe1234</dd>'),
        'Expected #rt-sha on /systems to retain cafe1234 · sha-cafe1234',
      );

      renderer.renderPage('packages');
      await waitForCondition(() => rootEl.innerHTML.includes('data-live-stat="npm-total"'));
      assert.ok(
        rootEl.innerHTML.includes('id="rt-sha">cafe1234 · sha-cafe1234</dd>'),
        'Expected #rt-sha on /packages to retain cafe1234 · sha-cafe1234',
      );
      assert.equal(versionCalls, 1);
    } finally {
      renderer.dispose();
      shellChrome.teardown();
      displayMatrix.dispose();
      portfolioEcosystemStore.reset();
      restore();
    }
  });
});
