import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  applyDisplayLayoutAttributes,
  measureContainer,
} from '#dist/features/layout-inspector/controllers/displayMatrixDom.js';
import { resolveDisplayLayout } from '#dist/features/layout-inspector/index.js';

describe('displayMatrixDom', () => {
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
