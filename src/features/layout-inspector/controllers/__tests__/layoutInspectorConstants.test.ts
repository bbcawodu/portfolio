import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  INSPECTOR_DATA_TARGET,
  INSPECTOR_ELEMENT_ID,
  isInspectorElementId,
} from '../layoutInspectorConstants.ts';

describe('layoutInspectorConstants', () => {
  it('freezes INSPECTOR_ELEMENT_ID with bare element IDs', () => {
    assert.equal(Object.isFrozen(INSPECTOR_ELEMENT_ID), true);
    assert.equal(INSPECTOR_ELEMENT_ID.readoutLeaks, 'inspector-readout-leaks');
    assert.equal(isInspectorElementId('inspector-readout-leaks'), true);
    assert.equal(isInspectorElementId('not-an-inspector-id'), false);
    for (const id of Object.values(INSPECTOR_ELEMENT_ID)) {
      assert.equal(typeof id, 'string');
      assert.ok(id.length > 0 && !id.startsWith('#'));
    }
  });

  it('freezes INSPECTOR_DATA_TARGET.layoutPreset with coupled attr, selector, and datasetKey', () => {
    assert.equal(Object.isFrozen(INSPECTOR_DATA_TARGET), true);
    assert.equal(Object.isFrozen(INSPECTOR_DATA_TARGET.layoutPreset), true);
    assert.equal(INSPECTOR_DATA_TARGET.layoutPreset.attr, 'data-layout-preset');
    assert.equal(INSPECTOR_DATA_TARGET.layoutPreset.selector, 'button[data-layout-preset]');
    assert.equal(INSPECTOR_DATA_TARGET.layoutPreset.datasetKey, 'layoutPreset');
  });
});
