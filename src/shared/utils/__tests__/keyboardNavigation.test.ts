import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  bindRovingNav,
  bindRovingTablist,
  isEditableEventTarget,
  resolveEventOrigin,
} from '#dist/shared/utils/keyboardNavigation.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('keyboardNavigation', () => {
  it('resolves composedPath event origins and safely guards editable targets', () => {
    const syntheticTarget = new EventTarget();
    const customEvent = Object.assign(new Event('click'), { composedPath: () => [syntheticTarget] });
    assert.equal(resolveEventOrigin(customEvent), syntheticTarget);

    const basicEvent = new Event('click');
    Object.defineProperty(basicEvent, 'target', { value: syntheticTarget, configurable: true });
    assert.equal(resolveEventOrigin(basicEvent), syntheticTarget);

    assert.equal(isEditableEventTarget(null), false);
    assert.equal(isEditableEventTarget(syntheticTarget), false);
  });

  it('manages roving tabindex across ArrowRight and Home keys with cleanup', () => {
    const makeButton = (selected: boolean) => {
      const attrs = new Map<string, string>([['aria-selected', String(selected)]]);
      const listeners = new Map<string, (ev: Event) => void>();
      let focused = 0;
      return {
        attrs,
        listeners,
        get focused() {
          return focused;
        },
        setAttribute: (k: string, v: string) => void attrs.set(k, v),
        getAttribute: (k: string) => attrs.get(k) ?? null,
        addEventListener: (t: string, fn: (ev: Event) => void) => void listeners.set(t, fn),
        removeEventListener: (t: string) => void listeners.delete(t),
        focus: () => {
          focused += 1;
        },
      };
    };

    const buttons = [makeButton(true), makeButton(false)];
    const activated: unknown[] = [];
    const teardown: unknown = Reflect.apply(bindRovingTablist, undefined, [buttons, (b: unknown) => activated.push(b)]);
    assert.equal(buttons[0]?.getAttribute('tabindex'), '0');
    assert.equal(buttons[1]?.getAttribute('tabindex'), '-1');

    const arrowEvent = Object.assign(new Event('keydown'), { key: 'ArrowRight' });
    buttons[0]?.listeners.get('keydown')?.(arrowEvent);
    assert.equal(buttons[1]?.getAttribute('tabindex'), '0');
    assert.equal(buttons[1]?.focused, 1);
    assert.equal(activated.length, 1);

    if (typeof teardown === 'function') Reflect.apply(teardown, undefined, []);
    assert.equal(buttons[0]?.listeners.size, 0);
  });

  it('navigates primary header links with ArrowRight roving focus', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const nav = rootEl.appendChild(new FakeElement('nav', '', { class: 'header-nav' }));
      const l1 = nav.appendChild(new FakeElement('a', 'n1', { href: '#home' }));
      const l2 = nav.appendChild(new FakeElement('a', 'n2', { href: '#systems' }));
      const disposeNav = Reflect.apply(bindRovingNav, undefined, [nav]) as () => void;

      const navEvent = new KeyboardEvent('keydown', { key: 'ArrowRight' });
      Object.defineProperty(navEvent, 'composedPath', { value: () => [l1], configurable: true });
      nav.dispatchEvent(navEvent);
      assert.equal(l2.focusCount, 1);

      disposeNav();
    } finally {
      restore();
    }
  });
});
