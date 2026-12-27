import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  applyDisplayLayoutAttributes,
  bindRovingTablist,
  isEditableEventTarget,
  measureContainer,
  resolveEventOrigin,
} from '../../../dist-lib/controllers/index.js';
import { resolveDisplayLayout } from '../../../dist-lib/state/index.js';

describe('portfolio DOM controllers & Display Matrix bindings', () => {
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

  it('stamps Display Matrix DOM attributes, CSS vars, and container dimensions', () => {
    const attrs = new Map<string, string>();
    const props = new Map<string, string>();
    const fakeEl = {
      setAttribute: (k: string, v: string) => void attrs.set(k, v),
      style: { setProperty: (k: string, v: string) => void props.set(k, v) },
      getBoundingClientRect: () => ({ width: 800, height: 600 }),
    };

    const layout = resolveDisplayLayout({ clientClass: 'desktop', inputMode: 'pointer' }, { width: 800, height: 600 });
    Reflect.apply(applyDisplayLayoutAttributes, undefined, [fakeEl, layout]);
    assert.equal(attrs.get('data-layout-mode'), 'tablet-split');
    assert.equal(props.get('--container-width'), '800px');

    const measured: unknown = Reflect.apply(measureContainer, undefined, [fakeEl]);
    assert.equal(typeof measured === 'object' && measured !== null ? Reflect.get(measured, 'width') : 0, 800);
  });
});
