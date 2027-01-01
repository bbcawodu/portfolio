import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  LAYOUT_OVERRIDE_SOURCE,
  isLayoutOverrideSource,
} from '../layoutOverrideSource.ts';

describe('layoutOverrideSource', () => {
  it('freezes LAYOUT_OVERRIDE_SOURCE and validates override source discriminants', () => {
    assert.equal(Object.isFrozen(LAYOUT_OVERRIDE_SOURCE), true);
    assert.equal(LAYOUT_OVERRIDE_SOURCE.api, 'api');
    assert.equal(LAYOUT_OVERRIDE_SOURCE.query, 'query');
    assert.equal(LAYOUT_OVERRIDE_SOURCE.none, 'none');

    assert.equal(isLayoutOverrideSource('api'), true);
    assert.equal(isLayoutOverrideSource('query'), true);
    assert.equal(isLayoutOverrideSource('none'), true);
    assert.equal(isLayoutOverrideSource('auto'), false);
    assert.equal(isLayoutOverrideSource(undefined), false);
  });
});
