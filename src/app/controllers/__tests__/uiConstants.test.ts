import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SBC_EVENTS } from '@openwebclient/ui-tokens/events';
import {
  SHELL_CHROME_EVENT,
  SHELL_CHROME_KEY,
  isShellChromeKey,
} from '../shellChromeConstants.ts';
import {
  FILTER_GROUP_DOM,
  PERSPECTIVE_DATA_TARGET,
  PERSPECTIVE_ELEMENT_ID,
  WALKTHROUGH_DOM,
  isPerspectiveElementId,
} from '../tablistConstants.ts';

describe('app controller UI constants', () => {
  it('freezes FILTER_GROUP_DOM with coupled selectors and dataset keys', () => {
    assert.equal(Object.isFrozen(FILTER_GROUP_DOM), true);
    assert.equal(FILTER_GROUP_DOM.systems.targetKey, 'filter');
    assert.equal(FILTER_GROUP_DOM.systems.cardDatasetKey, 'categories');
    assert.equal(FILTER_GROUP_DOM.impact.targetKey, 'companyFilter');
    assert.equal(FILTER_GROUP_DOM.engagements.cardDatasetKey, 'engagementCategory');
    for (const group of Object.values(FILTER_GROUP_DOM)) {
      assert.equal(Object.isFrozen(group), true);
      assert.ok(group.tabSelector.startsWith('button[data-'));
      assert.ok(group.statusSelector.endsWith('-filter-status'));
      assert.ok(group.emptySelector.endsWith('-filter-empty'));
      assert.ok(group.panelSelector.endsWith('-filter-panel'));
    }
  });

  it('freezes WALKTHROUGH_DOM, PERSPECTIVE_ELEMENT_ID, and PERSPECTIVE_DATA_TARGET', () => {
    assert.equal(Object.isFrozen(WALKTHROUGH_DOM), true);
    assert.equal(WALKTHROUGH_DOM.tab.datasetKey, 'walkthroughStep');
    assert.equal(WALKTHROUGH_DOM.panel.datasetKey, 'walkthroughPanel');
    assert.equal(Object.isFrozen(PERSPECTIVE_ELEMENT_ID), true);
    assert.equal(PERSPECTIVE_ELEMENT_ID.activeRole, 'perspective-active-role');
    assert.equal(isPerspectiveElementId(PERSPECTIVE_ELEMENT_ID.activeRole), true);
    assert.equal(isPerspectiveElementId('unknown-id'), false);
    assert.equal(Object.isFrozen(PERSPECTIVE_DATA_TARGET), true);
    assert.equal(PERSPECTIVE_DATA_TARGET.tab.datasetKey, 'perspectiveTab');
  });

  it('freezes SHELL_CHROME_EVENT to sbc-* custom events from SBC_EVENTS and SHELL_CHROME_KEY', () => {
    assert.equal(Object.isFrozen(SHELL_CHROME_EVENT), true);
    assert.equal(Object.isFrozen(SHELL_CHROME_KEY), true);
    assert.equal(SHELL_CHROME_EVENT.navigate, SBC_EVENTS.NAVIGATE);
    assert.equal(SHELL_CHROME_EVENT.devToolsLayoutStrict, SBC_EVENTS.DEVTOOLS_LAYOUT_STRICT_CHANGE);
    assert.equal(SHELL_CHROME_KEY.inspectorLower, 'd');
    assert.equal(SHELL_CHROME_KEY.inspectorUpper, 'D');
    assert.equal(isShellChromeKey('d'), true);
    assert.equal(isShellChromeKey('x'), false);
    for (const eventName of Object.values(SHELL_CHROME_EVENT)) {
      assert.ok(eventName.startsWith('sbc-'));
    }
  });
});
