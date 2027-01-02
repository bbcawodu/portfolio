import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { INSPECTOR_SELECTOR } from '../layoutInspectorConstants.ts';

describe('layoutInspectorConstants', () => {
  it('freezes INSPECTOR_SELECTOR with non-empty CSS selectors', () => {
    assert.equal(Object.isFrozen(INSPECTOR_SELECTOR), true);
    assert.equal(INSPECTOR_SELECTOR.readoutLeaks, '#inspector-readout-leaks');
    assert.equal(INSPECTOR_SELECTOR.layoutPresetButton, 'button[data-layout-preset]');
    for (const selector of Object.values(INSPECTOR_SELECTOR)) {
      assert.equal(typeof selector, 'string');
      assert.ok(selector.length > 0);
    }
  });
});
