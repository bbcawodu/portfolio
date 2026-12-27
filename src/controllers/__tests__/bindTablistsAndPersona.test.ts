import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { bindHeroPersonaLens, bindPageTablists, bindRovingNav } from '../../../dist-lib/controllers/index.js';
import { FakeElement, installFakeBrowserGlobals } from './domTestHarness.ts';

describe('portfolio bindPageTablists, bindHeroPersonaLens, and bindRovingNav controllers', () => {
  it('filters systems/deliverables cards, switches role lens DOM + URL, and navigates header links with Arrow keys', () => {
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

      rootEl.appendChild(new FakeElement('div', 'hero-lens-kicker'));
      rootEl.appendChild(new FakeElement('h1', 'hero-lens-headline'));
      rootEl.appendChild(new FakeElement('p', 'hero-lens-lead'));
      rootEl.appendChild(new FakeElement('a', 'hero-primary-cta'));
      rootEl.appendChild(new FakeElement('span', 'hero-panel-left'));
      rootEl.appendChild(new FakeElement('span', 'hero-panel-right'));
      rootEl.appendChild(new FakeElement('div', 'hero-impact-metrics'));
      rootEl.appendChild(new FakeElement('span', 'perspective-active-role'));
      rootEl.appendChild(new FakeElement('span', 'perspective-summary-headline'));

      const heroDef = rootEl.appendChild(new FakeElement('button', 'hl-def', { 'data-hero-lens': 'default' }));
      const heroEng = rootEl.appendChild(new FakeElement('button', 'hl-eng', { 'data-hero-lens': 'engineer' }));

      const sysBtnAll = rootEl.appendChild(new FakeElement('button', 'f-all', { 'data-filter': 'all' }));
      const sysBtnEdge = rootEl.appendChild(new FakeElement('button', 'f-edge', { 'data-filter': 'edge' }));
      const sysCard = rootEl.appendChild(new FakeElement('article', 'sc1', { class: 'sys-card', 'data-categories': 'streaming' }));

      const cmpBtn = rootEl.appendChild(new FakeElement('button', 'c-cr', { 'data-company-filter': 'crunchyroll' }));
      const delivCard = rootEl.appendChild(new FakeElement('article', 'dc1', { class: 'deliv-card', 'data-company': 'other' }));

      const wtBtn = rootEl.appendChild(new FakeElement('button', 'wt1', { 'data-walkthrough-step': 'step2' }));
      const wtPanel = rootEl.appendChild(new FakeElement('div', 'wp1', { 'data-walkthrough-panel': 'step1' }));

      const roleTab = rootEl.appendChild(new FakeElement('button', 'rt-exec', { 'data-perspective-tab': 'executive' }));
      const rolePanel = rootEl.appendChild(new FakeElement('div', 'rp-def', { 'data-perspective-panel': 'default' }));

      const disposeLens = Reflect.apply(bindHeroPersonaLens, undefined, [rootEl, '/', false]) as () => void;
      const disposeTabs = Reflect.apply(bindPageTablists, undefined, [rootEl, '/', false]) as Array<() => void>;

      assert.equal(heroDef.getAttribute('aria-selected'), 'true');
      heroEng.click();
      assert.match(window.location.href, /lens=engineer/);

      sysBtnEdge.click();
      assert.equal(sysCard.hidden, true);
      sysBtnAll.click();
      assert.equal(sysCard.hidden, false);

      cmpBtn.click();
      assert.equal(delivCard.hidden, true);

      wtBtn.click();
      assert.equal(wtPanel.hidden, true);

      roleTab.click();
      assert.equal(rolePanel.hidden, true);

      disposeNav();
      disposeLens();
      disposeTabs.forEach((fn) => fn());
    } finally {
      restore();
    }
  });
});
