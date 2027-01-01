import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PORTFOLIO_VIEW_ID } from '../../../shared/config/index.ts';
import {
  PORTFOLIO_ROUTE_COPY,
  formatPackagesNavLabel,
  formatPackagesTitle,
  formatUnknownViewError,
} from '../routerCopy.ts';

describe('routerCopy', () => {
  it('provides frozen route copy for every PortfolioViewId', () => {
    assert.equal(Object.isFrozen(PORTFOLIO_ROUTE_COPY), true);
    for (const viewId of Object.values(PORTFOLIO_VIEW_ID)) {
      const entry = PORTFOLIO_ROUTE_COPY[viewId];
      assert.equal(Object.isFrozen(entry), true);
      assert.ok(entry.navLabel.length > 0);
      assert.ok(entry.title.length > 0);
      assert.ok(entry.summary.length > 0);
    }
  });

  it('formats reactive package labels and unknown-view errors', () => {
    assert.equal(formatPackagesNavLabel(19), '19 Packages');
    assert.equal(formatPackagesTitle(19), '19 Published npm Packages — Bradley Awodu');
    assert.equal(formatUnknownViewError('missing'), 'Unknown portfolio view ID: "missing"');
  });
});
