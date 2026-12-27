import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindContainerDisplayMatrix } from '#dist/features/layout-inspector/controllers/bindDisplayMatrix.js';
import {
  runContinuousContainmentSweep,
  syncInspectorLeaksReadout,
  syncInspectorUi,
} from '#dist/features/layout-inspector/controllers/layoutInspectorSync.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('layoutInspectorSync', () => {
  it('syncs inspector controls, live box leaks readout, and 9-point containment sweep', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const strictBtn = rootEl.appendChild(new FakeElement('button', 'inspector-strict-toggle'));
      const reasonEl = rootEl.appendChild(new FakeElement('span', 'inspector-strict-reason'));
      const widthInput = rootEl.appendChild(new FakeElement('input', 'inspector-width'));
      const heightInput = rootEl.appendChild(new FakeElement('input', 'inspector-height'));
      const rotateBtn = rootEl.appendChild(new FakeElement('button', 'inspector-rotate-btn'));
      const scaleRange = rootEl.appendChild(new FakeElement('input', 'inspector-scale-range'));
      const scaleValue = rootEl.appendChild(new FakeElement('span', 'inspector-scale-value'));
      const leaksEl = rootEl.appendChild(new FakeElement('span', 'inspector-readout-leaks'));
      const statusEl = rootEl.appendChild(new FakeElement('div', 'inspector-sweep-status'));
      const presetBtn = rootEl.appendChild(new FakeElement('button', 'p-mob', { 'data-layout-preset': 'mobile-390' }));
      for (const id of ['inspector-readout-mode', 'inspector-readout-chrome', 'inspector-readout-cols', 'inspector-readout-hero', 'inspector-readout-strict']) {
        rootEl.appendChild(new FakeElement('span', id));
      }

      const controller = Reflect.apply(bindContainerDisplayMatrix, undefined, [
        rootEl,
        { clientClass: 'desktop', inputMode: 'pointer' },
      ]) as ReturnType<typeof bindContainerDisplayMatrix>;

      Reflect.apply(syncInspectorUi, undefined, [rootEl, controller.getLayout(), null, true]);
      assert.equal(strictBtn.textContent, 'Auto: ON');
      assert.equal(reasonEl.hidden, false);
      assert.equal(widthInput.disabled, true);
      assert.equal(heightInput.disabled, true);
      assert.equal(rotateBtn.disabled, true);
      assert.equal(scaleRange.disabled, true);
      assert.equal(presetBtn.disabled, true);
      assert.match(scaleValue.textContent, /0\.30 · 800px/);

      const leaks = Reflect.apply(syncInspectorLeaksReadout, undefined, [rootEl]) as number;
      assert.equal(leaks, 0);
      assert.equal(leaksEl.textContent, '0');

      const sweepLeaks = Reflect.apply(runContinuousContainmentSweep, undefined, [controller, statusEl]) as number;
      assert.equal(sweepLeaks, 0);
      assert.match(statusEl.textContent, /9\/9 scale points/);
      assert.match(statusEl.textContent, /PASS/);

      controller.dispose();
    } finally {
      restore();
    }
  });
});
