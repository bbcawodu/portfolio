import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindPageTablists } from '../../../dist-lib/controllers/bindPageTablists.js';
import { FakeElement, installFakeBrowserGlobals } from './domTestHarness.ts';

describe('bindPageTablists', () => {
  it('filters systems/deliverables cards and switches walkthrough and role perspective tabs', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      rootEl.appendChild(new FakeElement('span', 'perspective-active-role'));
      rootEl.appendChild(new FakeElement('span', 'perspective-summary-headline'));

      const sysBtnAll = rootEl.appendChild(new FakeElement('button', 'f-all', { 'data-filter': 'all' }));
      const sysBtnEdge = rootEl.appendChild(new FakeElement('button', 'f-edge', { 'data-filter': 'edge' }));
      const sysCard = rootEl.appendChild(new FakeElement('article', 'sc1', { class: 'sys-card', 'data-categories': 'streaming' }));

      const cmpBtn = rootEl.appendChild(new FakeElement('button', 'c-cr', { 'data-company-filter': 'crunchyroll' }));
      const delivCard = rootEl.appendChild(new FakeElement('article', 'dc1', { class: 'deliv-card', 'data-company': 'other' }));

      const wtBtn = rootEl.appendChild(new FakeElement('button', 'wt1', { 'data-walkthrough-step': 'step2' }));
      const wtPanel = rootEl.appendChild(new FakeElement('div', 'wp1', { 'data-walkthrough-panel': 'step1' }));

      const roleTab = rootEl.appendChild(new FakeElement('button', 'rt-exec', { 'data-perspective-tab': 'executive' }));
      const rolePanel = rootEl.appendChild(new FakeElement('div', 'rp-def', { 'data-perspective-panel': 'default' }));

      const disposeTabs = Reflect.apply(bindPageTablists, undefined, [rootEl, '/', false]) as Array<() => void>;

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

      disposeTabs.forEach((fn) => fn());
    } finally {
      restore();
    }
  });
});
