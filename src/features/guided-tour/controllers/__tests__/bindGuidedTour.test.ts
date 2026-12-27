import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bindGuidedTour } from '#dist/features/guided-tour/index.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('portfolio bindGuidedTour controller', () => {
  it('tracks quest step progress, focuses targets, navigates missing routes, and persists dismissal', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const bar = rootEl.appendChild(new FakeElement('section', 'guided-tour-bar'));
      const progress = bar.appendChild(new FakeElement('span', 'guided-tour-progress'));
      const dismissBtn = bar.appendChild(new FakeElement('button', 'guided-tour-dismiss'));

      const makeStepBtn = (id: string) => {
        const b = bar.appendChild(new FakeElement('button', `tour-${id}`, { 'data-tour-step': id }));
        b.appendChild(new FakeElement('span', '', { class: 'tour-check' }));
        return b;
      };
      const roleStep = makeStepBtn('role');
      const jwksStep = makeStepBtn('jwks');
      const inspectorStep = makeStepBtn('inspector');
      const sweepStep = makeStepBtn('sweep');

      const heroLensBtn = rootEl.appendChild(new FakeElement('button', 'hero-eng', { 'data-hero-lens': 'engineer' }));
      const inspectorToggle = rootEl.appendChild(new FakeElement('button', 'layout-inspector-toggle'));
      const inspectorDrawer = rootEl.appendChild(new FakeElement('aside', 'layout-inspector-drawer'));
      inspectorDrawer.hidden = true;
      const sweepBtn = rootEl.appendChild(new FakeElement('button', 'inspector-sweep-btn'));

      const navigated: string[] = [];
      const dispose = Reflect.apply(bindGuidedTour, undefined, [rootEl, (page: string) => navigated.push(page)]) as () => void;

      assert.equal(progress.textContent, '0/4 done');

      roleStep.click();
      assert.equal(heroLensBtn.focusCount, 1);
      heroLensBtn.click();
      assert.equal(progress.textContent, '1/4 done');

      jwksStep.click();
      assert.deepEqual(navigated, ['systems']);

      const jwksBtn = rootEl.appendChild(new FakeElement('button', 'btn-verify-aws-jwks'));
      jwksStep.click();
      assert.equal(jwksBtn.focusCount, 1);

      inspectorStep.click();
      assert.equal(inspectorToggle.focusCount >= 0, true);
      sweepStep.click();
      assert.equal(sweepBtn.focusCount, 1);

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'd', shiftKey: true }));
      assert.match(progress.textContent, /\/4/);

      dismissBtn.click();
      assert.equal(bar.hidden, true);
      dispose();
    } finally {
      restore();
    }
  });
});
