import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyEcosystemStateToDom } from '#dist/features/ecosystem-stats/controllers/ecosystemDomSync.js';
import { createInitialEcosystemState, selectEcosystemStats } from '#dist/features/ecosystem-stats/index.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('ecosystemDomSync', () => {
  it('syncs live RFC telemetry, package versions, and release provenance onto DOM nodes', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const shaEl = rootEl.appendChild(new FakeElement('span', 'rt-sha'));
      const rfcCountEl = rootEl.appendChild(new FakeElement('span', '', { 'data-live-stat': 'rfc-count' }));
      const owcWcCountEl = rootEl.appendChild(new FakeElement('span', '', { 'data-live-stat': 'owc-wc-count' }));
      const personaLensEl = rootEl.appendChild(new FakeElement('sbc-persona-lens', 'portfolio-persona-lens'));
      let personaSynced = false;
      personaLensEl.addEventListener('portfolio:ecosystem-sync', () => {
        personaSynced = true;
      });
      const pkgVerEl = rootEl.appendChild(
        new FakeElement('span', '', { 'data-live-pkg-ver': '@build-once-spa/governance' }),
      );

      const state = createInitialEcosystemState();
      Reflect.apply(applyEcosystemStateToDom, undefined, [rootEl, state]);

      assert.ok(Number(rfcCountEl.textContent) > 0);
      assert.equal(owcWcCountEl.textContent, String(selectEcosystemStats(state).openclientCustomElementCount));
      assert.equal(personaSynced, true);
      assert.ok(shaEl.textContent.length > 0);
      assert.match(pkgVerEl.textContent, /^\d+\.\d+\.\d+/);
    } finally {
      restore();
    }
  });
});
