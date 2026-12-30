import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  createRouteNotFoundError,
  isUnmatchedPortfolioRoute,
} from '#dist/app/routeErrorBoundary.js';
import { createPortfolioRouter } from '#dist/app/router/portfolioRouter.js';

describe('routeErrorBoundary', () => {
  it('flags unmatched routes and produces ERR-ROUTE-404 UserSafeError', () => {
    const router = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/does-not-exist' } },
    });
    const state = router.resolveCurrent();
    assert.equal(isUnmatchedPortfolioRoute(state), true);

    const err = createRouteNotFoundError(state.path);
    assert.equal(err.code, 'ERR-ROUTE-404');
    assert.equal(err.category, 'route');
    assert.equal(err.retryable, false);

    const info = err.toErrorScreenInfo();
    assert.equal(info.code, 'ERR-ROUTE-404');
    assert.ok(info.message?.includes('/does-not-exist'));
    assert.ok(info.message?.includes(`Ref: ${err.correlationId}`));
  });

  it('does not flag matched portfolio routes', () => {
    const router = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/systems' } },
    });
    assert.equal(isUnmatchedPortfolioRoute(router.resolveCurrent()), false);
  });
});
