import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { applyPersonaLensToDom } from '#dist/app/controllers/bindPersonaLens.js';
import { renderHomePage } from '#dist/routes/home/index.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('heroPersonaLensLayout', () => {
  it('renders .persona-lens-wrap inside .hero-lens-bar before .hero-grid with zero inline styles', () => {
    const html = renderHomePage('/', false);
    const barIdx = html.indexOf('class="wrap hero-lens-bar"');
    const lensWrapIdx = html.indexOf('class="persona-lens-wrap"');
    const heroGridIdx = html.indexOf('class="wrap hero-grid"');

    assert.ok(barIdx > -1, 'Expected .hero-lens-bar wrapper');
    assert.ok(lensWrapIdx > barIdx, 'Expected .persona-lens-wrap inside .hero-lens-bar');
    assert.ok(heroGridIdx > lensWrapIdx, 'Expected .persona-lens-wrap to precede .hero-grid');
    assert.ok(!/\sstyle=/.test(html), 'Home HTML must not emit inline style="" attributes');
  });

  it('updates hero content and applies .lens-updated feedback without emitting inline styles', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const headline = rootEl.appendChild(new FakeElement('h1', 'hero-lens-headline'));
      const lead = rootEl.appendChild(new FakeElement('p', 'hero-lens-lead'));
      const panel = rootEl.appendChild(new FakeElement('aside', undefined, { class: 'impact-panel' }));
      rootEl.appendChild(new FakeElement('div', 'hero-lens-kicker'));
      rootEl.appendChild(new FakeElement('a', 'hero-primary-cta'));
      rootEl.appendChild(new FakeElement('span', 'hero-panel-left'));
      rootEl.appendChild(new FakeElement('span', 'hero-panel-right'));
      rootEl.appendChild(new FakeElement('div', 'hero-impact-metrics'));

      Reflect.apply(applyPersonaLensToDom, undefined, [rootEl, 'engineer', '/', false]);

      assert.ok(headline.textContent.length > 0);
      assert.ok(lead.textContent.length > 0);
      assert.ok(headline.classList.contains('lens-updated'));
      assert.ok(lead.classList.contains('lens-updated'));
      assert.ok(panel.classList.contains('lens-updated'));
      assert.equal(headline.getAttribute('style'), null);
      assert.equal(lead.getAttribute('style'), null);
      assert.equal(panel.getAttribute('style'), null);
    } finally {
      restore();
    }
  });
});
