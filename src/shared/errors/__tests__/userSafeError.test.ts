import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  UserSafeError,
  createCorrelationId,
  isUserSafeError,
  toUserSafeError,
} from '#dist/shared/errors/userSafeError.js';

describe('UserSafeError', () => {
  it('generates diagnostic correlation IDs and adapts to <sbc-error-screen> ErrorScreenInfo', () => {
    const corr = createCorrelationId();
    assert.match(corr, /^pf-[a-z0-9]+-[a-z0-9]+$/);

    const err = new UserSafeError({
      code: 'ERR-NET-001',
      category: 'network',
      userMessage: 'Live JWKS endpoint unreachable',
      correlationId: corr,
      retryable: true,
    });

    assert.equal(isUserSafeError(err), true);
    assert.equal(isUserSafeError(new Error('plain')), false);
    assert.deepEqual(err.toErrorScreenInfo(), {
      code: 'ERR-NET-001',
      category: 'network',
      message: `Live JWKS endpoint unreachable (Ref: ${corr})`,
      retryable: true,
    });
  });

  it('classifies TimeoutError as ERR-NET-TIMEOUT and generic failures as ERR-NET-001', () => {
    const timeoutErr = Object.assign(new Error('The operation timed out'), { name: 'TimeoutError' });
    const safeTimeout = toUserSafeError(timeoutErr);
    assert.equal(safeTimeout.code, 'ERR-NET-TIMEOUT');
    assert.equal(safeTimeout.category, 'network');
    assert.ok(safeTimeout.correlationId.startsWith('pf-'));

    const safeNet = toUserSafeError(new Error('ECONNREFUSED'));
    assert.equal(safeNet.code, 'ERR-NET-001');
  });
});
