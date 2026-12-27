import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bindContainerDisplayMatrix, bindLayoutInspector } from '#dist/features/layout-inspector/index.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

function buildInspectorDom(rootEl: FakeElement) {
  const drawer = rootEl.appendChild(new FakeElement('aside', 'layout-inspector-drawer'));
  drawer.hidden = true;
  const toggleBtn = rootEl.appendChild(new FakeElement('button', 'layout-inspector-toggle'));
  const closeBtn = drawer.appendChild(new FakeElement('button', 'inspector-close-btn'));
  const strictBtn = drawer.appendChild(new FakeElement('button', 'inspector-strict-toggle'));
  const widthInput = drawer.appendChild(new FakeElement('input', 'inspector-width'));
  const heightInput = drawer.appendChild(new FakeElement('input', 'inspector-height'));
  const rotateBtn = drawer.appendChild(new FakeElement('button', 'inspector-rotate-btn'));
  const scaleRange = drawer.appendChild(new FakeElement('input', 'inspector-scale-range'));
  const sweepBtn = drawer.appendChild(new FakeElement('button', 'inspector-sweep-btn'));
  const statusEl = drawer.appendChild(new FakeElement('div', 'inspector-sweep-status'));
  const presetBtn = drawer.appendChild(new FakeElement('button', 'preset-mob', { 'data-layout-preset': 'mobile-390' }));
  for (const id of ['inspector-strict-reason', 'inspector-scale-value', 'inspector-readout-mode', 'inspector-readout-chrome', 'inspector-readout-cols', 'inspector-readout-hero', 'inspector-readout-strict', 'inspector-readout-leaks']) {
    drawer.appendChild(new FakeElement('span', id));
  }
  return { drawer, toggleBtn, closeBtn, strictBtn, widthInput, heightInput, rotateBtn, scaleRange, sweepBtn, statusEl, presetBtn };
}

describe('portfolio bindLayoutInspector & layoutInspectorSync controllers', () => {
  it('handles Shift+D, Escape, strict unlock, dimensions, rotate, scale scrub, preset, and 9-point sweep', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const dom = buildInspectorDom(rootEl);
      const controller = Reflect.apply(bindContainerDisplayMatrix, undefined, [
        rootEl,
        { clientClass: 'desktop', inputMode: 'pointer' },
      ]) as ReturnType<typeof bindContainerDisplayMatrix>;

      const dispose = Reflect.apply(bindLayoutInspector, undefined, [rootEl, controller]) as () => void;

      dom.toggleBtn.click();
      assert.equal(dom.drawer.hidden, false);

      dom.strictBtn.click();
      assert.equal(controller.getLayout().strictBinding, false);

      dom.widthInput.value = '900';
      dom.heightInput.value = '700';
      dom.widthInput.dispatchEvent(new Event('change'));
      assert.equal(controller.getLayout().width, 900);

      dom.rotateBtn.click();
      assert.equal(controller.getLayout().width, 700);

      dom.scaleRange.value = '0.25';
      dom.scaleRange.dispatchEvent(new Event('change'));

      dom.presetBtn.click();
      dom.sweepBtn.click();
      assert.match(dom.statusEl.textContent, /9\/9 scale points/);
      assert.match(dom.statusEl.textContent, /Box Leaks: 0/);

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      assert.equal(dom.drawer.hidden, true);

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', shiftKey: true }));
      assert.equal(dom.drawer.hidden, false);

      dom.closeBtn.click();
      assert.equal(dom.drawer.hidden, true);

      dispose();
      controller.dispose();
    } finally {
      restore();
    }
  });
});
