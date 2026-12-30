import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';
import { mountPortfolio } from '#dist/app/index.js';
import { portfolioEcosystemStore } from '#dist/features/ecosystem-stats/index.js';

class MutableIdElement extends FakeElement {
  override get id(): string {
    return super.id;
  }

  override set id(value: string) {
    this.setAttribute('id', value);
  }
}

async function waitForCondition(predicate: () => boolean, timeoutMs = 1000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!predicate()) {
    if (Date.now() > deadline) throw new Error('Timed out waiting for lazy route render');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

describe('main mountPortfolio bootstrap', () => {
  it('returns safely when rootEl is null', async () => {
    await assert.doesNotReject(() => mountPortfolio(null));
  });

  it('registers custom elements, injects #portfolio-styles once, wires store/matrix globals, and responds to popstate', async () => {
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

    let cleanup: (() => Promise<void>) | null = null;
    try {
      cleanup = await mountPortfolio(rootEl);

      assert.equal(defined.has('sbc-app-version'), true);
      assert.equal(defined.has('sbc-glossary-term'), true);
      assert.equal(headEl.querySelectorAll('#portfolio-styles').length, 1);
      assert.ok(rootEl.innerHTML.includes('Bradley Awodu'));
      assert.ok(window.__PORTFOLIO_DISPLAY_MATRIX__);
      assert.equal(window.__PORTFOLIO_ECOSYSTEM_STORE__, portfolioEcosystemStore);
      assert.match(String(Reflect.get(globalThis.document, 'title')), /Bradley Awodu/);

      window.location.pathname = '/systems';
      window.dispatchEvent(new Event('popstate'));
      await waitForCondition(() => rootEl.innerHTML.includes('id="systems-filter-panel"'));
      assert.equal(headEl.querySelectorAll('#portfolio-styles').length, 1);
      assert.ok(rootEl.innerHTML.includes('Systems'));
      assert.match(String(Reflect.get(globalThis.document, 'title')), /Open-Source Systems/);

      await cleanup();
      await cleanup();
      window.location.pathname = '/impact';
      window.dispatchEvent(new Event('popstate'));
      await new Promise((resolve) => setTimeout(resolve, 30));
      assert.ok(rootEl.innerHTML.includes('id="systems-filter-panel"'));
    } finally {
      await cleanup?.();
      portfolioEcosystemStore.reset();
      if (prevCustomElements) {
        Object.defineProperty(globalThis, 'customElements', prevCustomElements);
      } else {
        Reflect.deleteProperty(globalThis, 'customElements');
      }
      restore();
    }
  });

  it('mounts packaged file:// apps with hash routing, document.title updates, and hashchange teardown', async () => {
    const { rootEl, restore } = installFakeBrowserGlobals('file:///opt/app/index.html#/systems');
    try {
      const cleanup = await mountPortfolio(rootEl);

      await waitForCondition(() => rootEl.innerHTML.includes('id="systems-filter-panel"'));
      assert.ok(rootEl.innerHTML.includes('Systems'));
      assert.match(String(Reflect.get(globalThis.document, 'title')), /Open-Source Systems/);
      assert.ok(rootEl.innerHTML.includes('sbc-side-nav'));

      window.location.hash = '#/skills';
      window.dispatchEvent(new Event('hashchange'));
      await waitForCondition(() => rootEl.innerHTML.includes('Skills &amp; Contact'));
      assert.ok(rootEl.innerHTML.includes('Skills &amp; Contact'));
      assert.match(String(Reflect.get(globalThis.document, 'title')), /Skills & Contact/);

      await cleanup();
      window.location.hash = '#/impact';
      window.dispatchEvent(new Event('hashchange'));
      assert.ok(rootEl.innerHTML.includes('Skills &amp; Contact'));
    } finally {
      portfolioEcosystemStore.reset();
      restore();
    }
  });
});
