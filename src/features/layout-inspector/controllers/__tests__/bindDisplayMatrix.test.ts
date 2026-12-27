import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bindContainerDisplayMatrix } from '#dist/features/layout-inspector/index.js';
import { installFakeBrowserGlobals, FakeElement } from '#src/__tests__/domTestHarness.js';

describe('portfolio bindContainerDisplayMatrix controller', () => {
  it('supports strict unlock, mode/scale overrides, simulated viewports, subscriptions, and dispose', () => {
    const { rootEl, docEl, restore } = installFakeBrowserGlobals();
    try {
      const container = rootEl.appendChild(new FakeElement('section'));
      const seenModes: string[] = [];
      const ctrl = Reflect.apply(bindContainerDisplayMatrix, undefined, [
        container,
        { clientClass: 'desktop', inputMode: 'pointer' },
        { search: '' },
      ]) as ReturnType<typeof bindContainerDisplayMatrix>;

      const unsub = ctrl.subscribe((layout) => seenModes.push(layout.mode));
      assert.equal(ctrl.getLayout().strictBinding, true);
      assert.equal(docEl.getAttribute('data-layout-mode'), ctrl.getLayout().mode);

      const tvLayout = ctrl.setOverrideMode('tv-10ft');
      assert.equal(tvLayout.mode, 'tv-10ft');
      assert.equal(tvLayout.strictBinding, false);

      assert.equal(ctrl.setOverrideMode(null).strictBinding, true);

      const scaled = ctrl.setOverrideScale(1.5);
      assert.equal(scaled.scale01, 1);
      assert.equal(scaled.strictBinding, false);
      assert.equal(ctrl.setOverrideScale(null).strictBinding, true);

      const sim = ctrl.setSimulatedViewport({ width: 390, height: 844 }, { clientClass: 'mobile', inputMode: 'touch' });
      assert.equal(sim.mode, 'mobile-compact');
      assert.equal(ctrl.getDeviceContext().clientClass, 'mobile');
      assert.equal(ctrl.setSimulatedViewport(null, null).strictBinding, true);

      ctrl.setStrictBinding(false);
      assert.equal(ctrl.refresh().strictBinding, false);
      assert.equal(ctrl.setStrictBinding(true).strictBinding, true);

      window.dispatchEvent(new Event('resize'));
      unsub();
      ctrl.dispose();
      assert.ok(seenModes.includes('tv-10ft'));
      assert.ok(seenModes.includes('mobile-compact'));
    } finally {
      restore();
    }
  });
});
