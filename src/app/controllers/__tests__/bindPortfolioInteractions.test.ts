import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindPortfolioInteractions } from '#dist/app/controllers/bindPortfolioInteractions.js';
import { portfolioEcosystemStore } from '#dist/features/ecosystem-stats/index.js';
import { togglePortfolioThemePolarity } from '#dist/features/theme/index.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('bindPortfolioInteractions', () => {
  it('wires SPA route navigation, theme polarity toggle, version hydration, and clean disposal', async () => {
    const { rootEl, docEl, restore } = installFakeBrowserGlobals();
    try {
      docEl.setAttribute('data-theme', 'dark');
      const shaEl = rootEl.appendChild(new FakeElement('span', 'rt-sha'));
      const main = rootEl.appendChild(new FakeElement('main', 'main'));
      const navLink = main.appendChild(new FakeElement('a', 'go-sys', { href: '/systems', 'data-route-id': 'systems' }));

      const navigated: string[] = [];
      const disposeAll = Reflect.apply(bindPortfolioInteractions, undefined, [
        rootEl,
        async () => ({ commitSha: 'feed1234', releaseId: 'sha-feed1234' }),
        (pageId: string) => navigated.push(pageId),
      ]) as () => void;

      navLink.click();
      assert.deepEqual(navigated, ['systems']);

      await togglePortfolioThemePolarity();
      assert.equal(docEl.getAttribute('data-theme'), 'light');

      await new Promise((r) => setTimeout(r, 10));
      assert.match(shaEl.textContent, /feed1234/);

      disposeAll();
    } finally {
      portfolioEcosystemStore.reset();
      restore();
    }
  });

  it('does not overwrite an already-loaded release manifest when an in-flight loadVersion resolves late', async () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const shaEl = rootEl.appendChild(new FakeElement('span', 'rt-sha'));
      let resolveSlowVersion: (value: null) => void = () => {};
      const slowLoadVersion = () =>
        new Promise<null>((resolve) => {
          resolveSlowVersion = resolve;
        });

      const disposeAll = bindPortfolioInteractions(rootEl, slowLoadVersion);
      portfolioEcosystemStore.setReleaseManifest({ commitSha: 'cafe123456', releaseId: 'sha-cafe1234' });
      assert.match(shaEl.textContent, /cafe1234/);

      resolveSlowVersion(null);
      await new Promise((r) => setTimeout(r, 10));
      assert.match(shaEl.textContent, /cafe1234/);

      disposeAll();
    } finally {
      portfolioEcosystemStore.reset();
      restore();
    }
  });
});
