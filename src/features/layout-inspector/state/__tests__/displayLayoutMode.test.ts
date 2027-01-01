import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  DISPLAY_LAYOUT_MODE,
  DISPLAY_LAYOUT_MODES,
  isDisplayLayoutMode,
} from '../displayLayoutMode.ts';

describe('displayLayoutMode', () => {
  it('freezes DISPLAY_LAYOUT_MODE and matches DISPLAY_LAYOUT_MODES', () => {
    assert.equal(Object.isFrozen(DISPLAY_LAYOUT_MODE), true);
    assert.equal(DISPLAY_LAYOUT_MODE['tablet-split'], 'tablet-split');
    assert.equal(DISPLAY_LAYOUT_MODE['tv-10ft'], 'tv-10ft');
    assert.deepEqual(Object.values(DISPLAY_LAYOUT_MODE), [...DISPLAY_LAYOUT_MODES]);
  });

  it('validates layout mode strings via isDisplayLayoutMode', () => {
    for (const mode of DISPLAY_LAYOUT_MODES) {
      assert.equal(isDisplayLayoutMode(mode), true);
    }
    assert.equal(isDisplayLayoutMode('mobile-landscape'), false);
    assert.equal(isDisplayLayoutMode(null), false);
    assert.equal(isDisplayLayoutMode(123), false);
  });
});
