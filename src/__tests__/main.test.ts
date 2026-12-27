import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FakeElement, installFakeBrowserGlobals } from '#src/controllers/__tests__/domTestHarness.js';
import { mountPortfolio } from '#dist/main.js';
import { portfolioEcosystemStore } from '#dist/state/index.js';

class MutableIdElement extends FakeElement {
  override get id(): string {
    return super.id;
  }

  override set id(value: string) {
    this.setAttribute('id', value);
  }
}

describe('main mountPortfolio bootstrap', () => {
  it('returns safely when rootEl is null', () => {
    assert.doesNotThrow(() => mountPortfolio(null));
  });

  it('registers custom elements, injects #portfolio-styles once, wires store/matrix globals, and responds to popstate', () => {
    const { rootEl, docEl, restore } = installFakeBrowserGlobals('https://bradleyawodu.com/');
    const headEl = new MutableIdElement('head');
    docEl.appendChild(headEl);

    const defined = new Map<string, unknown>();
    const prevCustomElements = Object.getOwnPropertyDescriptor(globalThis, 'customElements');
    Object.defineProperty(globalThis, 'customElements', {
      configurable: true,
      writable: true,
      value: {
        get: (name: string) => defined.get(name),
        define: (name: string, ctor: unknown) => {
          defined.set(name, ctor);
        },
      },
    });

    Reflect.set(globalThis.document, 'head', headEl);
    Reflect.set(globalThis.document, 'title', '');
    Reflect.set(globalThis.document, 'getElementById', (id: string) => docEl.querySelector(`#${id}`));
    Reflect.set(globalThis.document, 'createElement', (tag: string) => new MutableIdElement(tag));

    try {
      Reflect.apply(mountPortfolio, undefined, [rootEl]);

      assert.equal(defined.has('sbc-app-version'), true);
      assert.equal(defined.has('sbc-glossary-term'), true);
      assert.equal(headEl.querySelectorAll('#portfolio-styles').length, 1);
      assert.ok(rootEl.innerHTML.includes('Bradley Awodu'));
      assert.ok(window.__PORTFOLIO_DISPLAY_MATRIX__);
      assert.equal(window.__PORTFOLIO_ECOSYSTEM_STORE__, portfolioEcosystemStore);
      assert.match(String(Reflect.get(globalThis.document, 'title')), /Bradley Awodu/);

      window.location.pathname = '/systems';
      window.dispatchEvent(new Event('popstate'));
      assert.equal(headEl.querySelectorAll('#portfolio-styles').length, 1);
      assert.ok(rootEl.innerHTML.includes('Systems'));
    } finally {
      portfolioEcosystemStore.reset();
      if (prevCustomElements) {
        Object.defineProperty(globalThis, 'customElements', prevCustomElements);
      } else {
        Reflect.deleteProperty(globalThis, 'customElements');
      }
      restore();
    }
  });
});
