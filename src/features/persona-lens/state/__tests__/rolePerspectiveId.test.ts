import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ROLE_PERSPECTIVE_ID,
  ROLE_PERSPECTIVE_IDS,
  isRolePerspectiveId,
} from '../rolePerspectiveId.ts';

describe('rolePerspectiveId', () => {
  it('freezes ROLE_PERSPECTIVE_ID and validates canonical persona IDs', () => {
    assert.equal(Object.isFrozen(ROLE_PERSPECTIVE_ID), true);
    assert.equal(Object.isFrozen(ROLE_PERSPECTIVE_IDS), true);
    assert.equal(ROLE_PERSPECTIVE_ID.default, 'default');
    assert.equal(ROLE_PERSPECTIVE_IDS.length, 7);

    for (const id of ROLE_PERSPECTIVE_IDS) {
      assert.equal(isRolePerspectiveId(id), true);
    }

    assert.equal(isRolePerspectiveId('cto'), false);
    assert.equal(isRolePerspectiveId(''), false);
    assert.equal(isRolePerspectiveId(null), false);
    assert.equal(isRolePerspectiveId(123), false);
  });
});
