import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { bindPageTablists } from '#dist/app/controllers/bindPageTablists.js';
import { FakeElement, installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('bindPageTablists', () => {
  it('filters systems/deliverables cards and announces result counts, empty states, and tabpanel linkage', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      rootEl.appendChild(new FakeElement('span', 'perspective-active-role'));
      rootEl.appendChild(new FakeElement('span', 'perspective-summary-headline'));

      const sysPanel = rootEl.appendChild(
        new FakeElement('div', 'systems-filter-panel', {
          role: 'tabpanel',
          'aria-labelledby': 'systems-filter-tab-all',
        }),
      );
      const sysStatus = rootEl.appendChild(new FakeElement('p', 'systems-filter-status', {
        role: 'status',
        'aria-live': 'polite',
      }));
      sysStatus.textContent = 'Showing 3 of 3 systems · All';
      const sysEmpty = rootEl.appendChild(new FakeElement('p', 'systems-filter-empty'));
      sysEmpty.hidden = true;

      const sysBtnAll = rootEl.appendChild(
        new FakeElement('button', 'systems-filter-tab-all', { 'data-filter': 'all' }),
      );
      sysBtnAll.textContent = 'All (3)';
      const sysBtnEdge = rootEl.appendChild(
        new FakeElement('button', 'systems-filter-tab-edge', { 'data-filter': 'edge' }),
      );
      sysBtnEdge.textContent = 'Edge & Build-Once (1)';
      const sysBtnDefense = rootEl.appendChild(
        new FakeElement('button', 'systems-filter-tab-defense', { 'data-filter': 'defense' }),
      );
      sysBtnDefense.textContent = 'Defense (0)';
      const sysCardEdge = rootEl.appendChild(
        new FakeElement('article', 'sc1', { class: 'sys-card', 'data-categories': 'streaming,edge' }),
      );
      const sysCardOther = rootEl.appendChild(
        new FakeElement('article', 'sc2', { class: 'sys-card', 'data-categories': 'healthcare' }),
      );
      const sysCardThird = rootEl.appendChild(
        new FakeElement('article', 'sc3', { class: 'sys-card', 'data-categories': 'streaming' }),
      );

      const impactPanel = rootEl.appendChild(
        new FakeElement('div', 'impact-filter-panel', {
          role: 'tabpanel',
          'aria-labelledby': 'impact-filter-tab-all',
        }),
      );
      const impactStatus = rootEl.appendChild(new FakeElement('p', 'impact-filter-status', {
        role: 'status',
        'aria-live': 'polite',
      }));
      impactStatus.textContent = 'Showing 2 of 2 deliverables · All Streaming';
      const impactEmpty = rootEl.appendChild(new FakeElement('p', 'impact-filter-empty'));
      impactEmpty.hidden = true;

      const cmpBtnAll = rootEl.appendChild(
        new FakeElement('button', 'impact-filter-tab-all', { 'data-company-filter': 'all' }),
      );
      cmpBtnAll.textContent = 'All Streaming (2)';
      const cmpBtnFlagship = rootEl.appendChild(
        new FakeElement('button', 'impact-filter-tab-flagship', { 'data-company-filter': 'flagship' }),
      );
      cmpBtnFlagship.textContent = 'Flagship Smart TV & Multi-OEM (1)';
      const cmpBtnFallback = rootEl.appendChild(
        new FakeElement('button', '', { 'data-company-filter': 'legacy' }),
      );
      const delivFlagship = rootEl.appendChild(
        new FakeElement('article', 'dc1', { class: 'deliv-card', 'data-company': 'flagship' }),
      );
      const delivOther = rootEl.appendChild(
        new FakeElement('article', 'dc2', { class: 'deliv-card', 'data-company': 'legacy' }),
      );

      const engPanel = rootEl.appendChild(
        new FakeElement('div', 'engagements-filter-panel', {
          role: 'tabpanel',
          'aria-labelledby': 'engagements-filter-tab-all',
        }),
      );
      const engStatus = rootEl.appendChild(new FakeElement('p', 'engagements-filter-status', {
        role: 'status',
        'aria-live': 'polite',
      }));
      engStatus.textContent = 'Showing 2 of 2 engagements · All Models';
      const engEmpty = rootEl.appendChild(new FakeElement('p', 'engagements-filter-empty'));
      engEmpty.hidden = true;

      const engBtnAll = rootEl.appendChild(
        new FakeElement('button', 'engagements-filter-tab-all', { 'data-engagement-filter': 'all' }),
      );
      engBtnAll.textContent = 'All Models (2)';
      const engBtnDelivery = rootEl.appendChild(
        new FakeElement('button', 'engagements-filter-tab-delivery', { 'data-engagement-filter': 'delivery' }),
      );
      engBtnDelivery.textContent = 'Delivery & SOW (1)';
      const engCardDelivery = rootEl.appendChild(
        new FakeElement('article', 'ec1', { class: 'sys-card', 'data-engagement-category': 'delivery' }),
      );
      const engCardAudit = rootEl.appendChild(
        new FakeElement('article', 'ec2', { class: 'sys-card', 'data-engagement-category': 'audits' }),
      );

      const wtBtn = rootEl.appendChild(new FakeElement('button', 'wt1', { 'data-walkthrough-step': 'step2' }));
      const wtPanel = rootEl.appendChild(new FakeElement('div', 'wp1', { 'data-walkthrough-panel': 'step1' }));

      const roleTab = rootEl.appendChild(new FakeElement('button', 'rt-exec', { 'data-perspective-tab': 'executive' }));
      const rolePanel = rootEl.appendChild(new FakeElement('div', 'rp-def', { 'data-perspective-panel': 'default' }));

      const disposeTabs = Reflect.apply(bindPageTablists, undefined, [rootEl, '/', false]) as Array<() => void>;

      sysBtnEdge.click();
      assert.equal(sysCardEdge.hidden, false);
      assert.equal(sysCardOther.hidden, true);
      assert.equal(sysStatus.textContent, 'Showing 1 of 3 systems · Edge & Build-Once');
      assert.equal(sysPanel.getAttribute('aria-labelledby'), 'systems-filter-tab-edge');
      assert.equal(sysEmpty.hidden, true);
      assert.equal(sysBtnEdge.getAttribute('aria-selected'), 'true');
      assert.equal(sysBtnAll.getAttribute('aria-selected'), 'false');
      assert.equal(sysBtnEdge.getAttribute('tabindex'), '0');

      let statusWrites = 0;
      let currentStatus = sysStatus.textContent;
      Object.defineProperty(sysStatus, 'textContent', {
        configurable: true,
        get: () => currentStatus,
        set: (value: string) => {
          statusWrites += 1;
          currentStatus = value;
        },
      });
      sysBtnEdge.click();
      assert.equal(statusWrites, 0, 'Re-selecting the active filter must not rewrite an unchanged live region');

      sysBtnDefense.click();
      assert.equal(sysStatus.textContent, 'Showing 0 of 3 systems · Defense');
      assert.equal(sysEmpty.hidden, false);
      assert.equal(sysCardEdge.hidden, true);
      assert.equal(sysCardOther.hidden, true);
      assert.equal(sysCardThird.hidden, true);

      sysBtnAll.click();
      assert.equal(sysStatus.textContent, 'Showing 3 of 3 systems · All');
      assert.equal(sysEmpty.hidden, true);
      assert.equal(sysCardEdge.hidden, false);
      assert.equal(sysCardOther.hidden, false);
      assert.equal(sysCardThird.hidden, false);

      cmpBtnFlagship.click();
      assert.equal(delivFlagship.hidden, false);
      assert.equal(delivOther.hidden, true);
      assert.equal(impactStatus.textContent, 'Showing 1 of 2 deliverables · Flagship Smart TV & Multi-OEM');
      assert.equal(impactPanel.getAttribute('aria-labelledby'), 'impact-filter-tab-flagship');
      assert.equal(impactEmpty.hidden, true);

      cmpBtnFallback.click();
      assert.equal(delivOther.hidden, false);
      assert.equal(delivFlagship.hidden, true);
      assert.equal(impactStatus.textContent, 'Showing 1 of 2 deliverables · legacy');
      assert.equal(impactPanel.getAttribute('aria-labelledby'), 'impact-filter-tab-flagship');

      cmpBtnAll.click();
      assert.equal(impactStatus.textContent, 'Showing 2 of 2 deliverables · All Streaming');
      assert.equal(impactPanel.getAttribute('aria-labelledby'), 'impact-filter-tab-all');

      engBtnDelivery.click();
      assert.equal(engCardDelivery.hidden, false);
      assert.equal(engCardAudit.hidden, true);
      assert.equal(engStatus.textContent, 'Showing 1 of 2 engagements · Delivery & SOW');
      assert.equal(engPanel.getAttribute('aria-labelledby'), 'engagements-filter-tab-delivery');
      assert.equal(engEmpty.hidden, true);

      engBtnAll.click();
      assert.equal(engCardDelivery.hidden, false);
      assert.equal(engCardAudit.hidden, false);
      assert.equal(engStatus.textContent, 'Showing 2 of 2 engagements · All Models');
      assert.equal(engPanel.getAttribute('aria-labelledby'), 'engagements-filter-tab-all');

      wtBtn.click();
      assert.equal(wtPanel.hidden, true);

      roleTab.click();
      assert.equal(rolePanel.hidden, true);

      disposeTabs.forEach((fn) => fn());
    } finally {
      restore();
    }
  });

  it('tolerates filter tablists without live-region, empty-state, or tabpanel markup', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const fallbackBtn = rootEl.appendChild(new FakeElement('button', '', { 'data-filter': '' }));
      const card = rootEl.appendChild(
        new FakeElement('article', 'sc1', { class: 'sys-card', 'data-categories': 'edge' }),
      );

      const disposeTabs = Reflect.apply(bindPageTablists, undefined, [rootEl, '/', false]) as Array<() => void>;

      fallbackBtn.click();
      assert.equal(card.hidden, false);
      assert.equal(fallbackBtn.getAttribute('aria-selected'), 'true');

      disposeTabs.forEach((fn) => fn());
    } finally {
      restore();
    }
  });

  it('returns no-op cleanups when no filter tablists are present', () => {
    const { rootEl, restore } = installFakeBrowserGlobals();
    try {
      const disposeTabs = Reflect.apply(bindPageTablists, undefined, [rootEl, '/', false]) as Array<() => void>;
      assert.equal(disposeTabs.length, 5);
      disposeTabs.forEach((fn) => fn());
    } finally {
      restore();
    }
  });
});
