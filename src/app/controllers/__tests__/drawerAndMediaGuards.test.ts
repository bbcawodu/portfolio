import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  bindDrawerDialog,
  bindMediaFallbackGuards,
} from '#dist/app/controllers/drawerAndMediaGuards.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('drawerAndMediaGuards', () => {
  it('binds drawer open/close/Escape/Tab trap and media fallback guards', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const menuBtn = rootEl.appendChild(new FakeElement('button', 'mobile-menu-btn'));
      const drawer = rootEl.appendChild(new FakeElement('aside', 'mobile-drawer'));
      const closeBtn = drawer.appendChild(new FakeElement('button', 'mobile-close-btn'));
      const link = drawer.appendChild(new FakeElement('a', 'dl1', { href: '/systems' }));
      const backdrop = rootEl.appendChild(new FakeElement('div', 'mobile-backdrop'));

      const disposeDrawer = Reflect.apply(bindDrawerDialog, undefined, [
        { menuBtn, closeBtn, drawer, backdrop },
      ]) as () => void;

      menuBtn.click();
      assert.equal(drawer.classList.contains('open'), true);

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
      assert.equal(drawer.classList.contains('open'), false);

      menuBtn.click();
      link.click();
      assert.equal(drawer.classList.contains('open'), false);
      disposeDrawer();

      const previewBox = rootEl.appendChild(new FakeElement('div', 'box1', { class: 'sys-preview media-loading' }));
      const brokenImg = previewBox.appendChild(new FakeElement('img'));
      brokenImg.complete = true;
      brokenImg.naturalWidth = 0;
      brokenImg.alt = 'Offline preview';

      const disposeMedia = Reflect.apply(bindMediaFallbackGuards, undefined, [rootEl]) as () => void;
      assert.equal(previewBox.classList.contains('media-fallback'), true);
      disposeMedia();
    } finally {
      restore();
    }
  });
});
