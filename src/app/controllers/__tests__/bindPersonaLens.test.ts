import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  applyPersonaLensToDom,
  bindHeroPersonaLens,
} from '#dist/app/controllers/bindPersonaLens.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('bindPersonaLens', () => {
  it('switches hero lens framing in-place, syncs URL query, and updates perspective badges', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const kicker = rootEl.appendChild(new FakeElement('div', 'hero-lens-kicker'));
      const headline = rootEl.appendChild(new FakeElement('h1', 'hero-lens-headline'));
      rootEl.appendChild(new FakeElement('p', 'hero-lens-lead'));
      rootEl.appendChild(new FakeElement('a', 'hero-primary-cta'));
      rootEl.appendChild(new FakeElement('span', 'hero-panel-left'));
      rootEl.appendChild(new FakeElement('span', 'hero-panel-right'));
      rootEl.appendChild(new FakeElement('div', 'hero-impact-metrics'));
      const roleBadge = rootEl.appendChild(new FakeElement('span', 'perspective-active-role'));
      rootEl.appendChild(new FakeElement('span', 'perspective-summary-headline'));

      const heroDef = rootEl.appendChild(new FakeElement('button', 'hl-def', { 'data-hero-lens': 'default' }));
      const heroEng = rootEl.appendChild(new FakeElement('button', 'hl-eng', { 'data-hero-lens': 'engineer' }));

      const disposeLens = Reflect.apply(bindHeroPersonaLens, undefined, [rootEl, '/', false]) as () => void;

      assert.equal(heroDef.getAttribute('aria-selected'), 'true');
      heroEng.click();
      assert.match(window.location.href, /lens=engineer/);
      assert.equal(roleBadge.textContent, 'Staff Engineer');

      Reflect.apply(applyPersonaLensToDom, undefined, [rootEl, 'executive', '/', false]);
      assert.ok(kicker.innerHTML.includes('kicker-dot'));
      assert.ok(headline.textContent.length > 0);
      assert.equal(roleBadge.textContent, 'CTO');

      disposeLens();
    } finally {
      restore();
    }
  });
});
