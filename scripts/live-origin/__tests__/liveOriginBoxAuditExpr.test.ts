import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import vm from 'node:vm';

import { LIVE_BOX_AUDIT_EXPR } from '../liveOriginBoxAuditExpr.ts';

describe('liveOriginBoxAuditExpr', () => {
  it('compiles as valid browser JS expression and returns expected box-audit keys', () => {
    assert.doesNotThrow(() => new vm.Script(LIVE_BOX_AUDIT_EXPR));

    for (const field of ['len:', 'overflow:', 'navLinks:', 'svgLeaks', 'htmlEscapes', 'stuckOpacity']) {
      assert.ok(LIVE_BOX_AUDIT_EXPR.includes(field), `Missing return field ${field}`);
    }
    for (const selector of ['svg', '.reveal, .sys-card, .deliv-card', 'nav a, header a']) {
      assert.ok(LIVE_BOX_AUDIT_EXPR.includes(selector), `Missing selector ${selector}`);
    }
  });
});
