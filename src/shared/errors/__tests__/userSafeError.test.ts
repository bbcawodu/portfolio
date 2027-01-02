import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  USER_SAFE_ERROR_CATEGORY,
  USER_SAFE_ERROR_CODE,
  USER_SAFE_ERROR_REGISTRY,
  UserSafeError,
  createCorrelationId,
  isUserSafeError,
  isUserSafeErrorCategory,
  isUserSafeErrorCode,
  toUserSafeError,
} from '#dist/shared/errors/index.js';

describe('UserSafeError', () => {
  it('generates diagnostic correlation IDs and adapts to <sbc-error-screen> ErrorScreenInfo', () => {
    const corr = createCorrelationId();
    assert.match(corr, /^pf-[a-z0-9]+-[a-z0-9]+$/);

    const err = new UserSafeError({
      code: USER_SAFE_ERROR_CODE.netUnreachable,
      category: USER_SAFE_ERROR_CATEGORY.network,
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

  it('derives category, defaultMessage, and retryable from USER_SAFE_ERROR_REGISTRY', () => {
    for (const code of Object.values(USER_SAFE_ERROR_CODE)) {
      assert.equal(isUserSafeErrorCode(code), true);
      const descriptor = USER_SAFE_ERROR_REGISTRY[code];
      assert.equal(descriptor.code, code);
      assert.equal(isUserSafeErrorCategory(descriptor.category), true);

      const err = new UserSafeError({ code });
      assert.equal(err.category, descriptor.category);
      assert.equal(err.userMessage, descriptor.defaultMessage);
      assert.equal(err.retryable, descriptor.retryable);
    }

    assert.equal(isUserSafeErrorCode('ERR-UNKNOWN'), false);
    assert.equal(isUserSafeErrorCategory('other'), false);
  });

  it('classifies TimeoutError as ERR-NET-TIMEOUT and generic failures as ERR-NET-001', () => {
    const timeoutErr = Object.assign(new Error('The operation timed out'), { name: 'TimeoutError' });
    const safeTimeout = toUserSafeError(timeoutErr);
    assert.equal(safeTimeout.code, USER_SAFE_ERROR_CODE.netTimeout);
    assert.equal(safeTimeout.category, USER_SAFE_ERROR_CATEGORY.network);
    assert.ok(safeTimeout.correlationId.startsWith('pf-'));

    const safeNet = toUserSafeError(new Error('ECONNREFUSED'));
    assert.equal(safeNet.code, USER_SAFE_ERROR_CODE.netUnreachable);
  });
});
