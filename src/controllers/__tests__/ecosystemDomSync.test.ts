import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyEcosystemStateToDom } from '../../../dist-lib/controllers/ecosystemDomSync.js';
import { createInitialEcosystemState } from '../../../dist-lib/state/index.js';
import { FakeElement, installFakeBrowserGlobals } from './domTestHarness.ts';

describe('ecosystemDomSync', () => {
  it('syncs live RFC telemetry, package versions, and release provenance onto DOM nodes', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const shaEl = rootEl.appendChild(new FakeElement('span', 'rt-sha'));
      const rfcCountEl = rootEl.appendChild(new FakeElement('span', '', { 'data-live-stat': 'rfc-count' }));
      const pkgVerEl = rootEl.appendChild(
        new FakeElement('span', '', { 'data-live-pkg-ver': '@build-once-spa/governance' }),
      );

      const state = createInitialEcosystemState();
      Reflect.apply(applyEcosystemStateToDom, undefined, [rootEl, state]);

      assert.ok(Number(rfcCountEl.textContent) > 0);
      assert.ok(shaEl.textContent.length > 0);
      assert.match(pkgVerEl.textContent, /^\d+\.\d+\.\d+/);
    } finally {
      restore();
    }
  });
});
