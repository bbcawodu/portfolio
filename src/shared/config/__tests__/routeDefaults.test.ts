import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { DEFAULT_ROUTE_PATH, PORTFOLIO_ROUTE_MAP } from '../index.ts';

describe('routeDefaults', () => {
  it('sets DEFAULT_ROUTE_PATH to the canonical home route path', () => {
    assert.equal(DEFAULT_ROUTE_PATH, '/');
    assert.equal(DEFAULT_ROUTE_PATH, PORTFOLIO_ROUTE_MAP.home);
  });
});
