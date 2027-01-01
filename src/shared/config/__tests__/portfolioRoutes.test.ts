import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  PORTFOLIO_ROUTE_MAP,
  PORTFOLIO_ROUTE_SPECS,
  PORTFOLIO_VIEW_ID,
  isPortfolioRoutePath,
  isPortfolioViewId,
} from '../portfolioRoutes.ts';

describe('portfolioRoutes', () => {
  it('exposes a frozen typed route map covering all 6 canonical portfolio routes', () => {
    assert.equal(Object.isFrozen(PORTFOLIO_ROUTE_MAP), true);
    assert.deepEqual(PORTFOLIO_ROUTE_MAP, {
      home: '/',
      impact: '/impact',
      packages: '/packages',
      skills: '/skills',
      systems: '/systems',
      tooling: '/tooling',
    });
    assert.equal(PORTFOLIO_ROUTE_SPECS.length, 6);
    for (const spec of PORTFOLIO_ROUTE_SPECS) {
      assert.equal(PORTFOLIO_VIEW_ID[spec.id], spec.id);
      assert.equal(PORTFOLIO_ROUTE_MAP[spec.id], spec.path);
    }
  });

  it('validates view IDs and route paths via runtime guards', () => {
    assert.equal(isPortfolioViewId('home'), true);
    assert.equal(isPortfolioViewId('tooling'), true);
    assert.equal(isPortfolioViewId('unknown'), false);
    assert.equal(isPortfolioViewId(null), false);

    assert.equal(isPortfolioRoutePath('/'), true);
    assert.equal(isPortfolioRoutePath('/packages'), true);
    assert.equal(isPortfolioRoutePath('/missing'), false);
    assert.equal(isPortfolioRoutePath(undefined), false);
  });
});
