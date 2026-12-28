import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  bindRevealObserver,
  revealAllElements,
  toggleThemeWithTransition,
} from '#dist/features/theme/controllers/themeAndReveal.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('themeAndReveal', () => {
  it('toggles light/dark theme attribute and reveals all .reveal cards cleanly', () => {
    const { rootEl, docEl, restore } = installFakeBrowserGlobals();
    try {
      const themeBtn = rootEl.appendChild(new FakeElement('button', 'theme-toggle'));
      docEl.setAttribute('data-theme', 'dark');

      Reflect.apply(toggleThemeWithTransition, undefined, [themeBtn]);
      assert.equal(docEl.getAttribute('data-theme'), 'light');
      assert.equal(docEl.styleProps.get('--sbc-surface'), '#ffffff');
      assert.ok(themeBtn.innerHTML.includes('<svg '));

      Reflect.apply(toggleThemeWithTransition, undefined, [themeBtn]);
      assert.equal(docEl.getAttribute('data-theme'), 'dark');

      const card = rootEl.appendChild(new FakeElement('article', 'c1', { class: 'reveal' }));
      Reflect.apply(revealAllElements, undefined, [rootEl]);
      assert.equal(card.classList.contains('in'), true);

      const card2 = rootEl.appendChild(new FakeElement('article', 'c2', { class: 'reveal' }));
      const disposeReveal = Reflect.apply(bindRevealObserver, undefined, [rootEl]) as () => void;
      assert.equal(card2.classList.contains('in'), true);
      disposeReveal();
    } finally {
      restore();
    }
  });
});
