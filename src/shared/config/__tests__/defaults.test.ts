import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_UPSTREAM_DEFAULTS } from '#dist/shared/config/index.js';

describe('portfolio config defaults', () => {
  it('exposes frozen HTTPS upstream URLs and canonical repository targets', () => {
    assert.equal(Object.isFrozen(PORTFOLIO_UPSTREAM_DEFAULTS), true);
    assert.equal(PORTFOLIO_UPSTREAM_DEFAULTS.canonicalSiteUrl, 'https://bbcawodu-portfolio.web.app/');
    assert.equal(PORTFOLIO_UPSTREAM_DEFAULTS.rootDeployRepo, 'bbcawodu/bbcawodu.github.io');
    assert.match(PORTFOLIO_UPSTREAM_DEFAULTS.rfcManifestUrl, /^https:\/\/raw\.githubusercontent\.com\//);
    assert.match(PORTFOLIO_UPSTREAM_DEFAULTS.npmSearchApiUrl, /^https:\/\/registry\.npmjs\.org\//);
    assert.match(PORTFOLIO_UPSTREAM_DEFAULTS.buildOnceRepoUrl, /^https:\/\/github\.com\//);
    assert.match(PORTFOLIO_UPSTREAM_DEFAULTS.openClientRepoUrl, /^https:\/\/github\.com\//);
    assert.match(PORTFOLIO_UPSTREAM_DEFAULTS.engineeringRfcsRepoUrl, /^https:\/\/github\.com\//);
    assert.equal(PORTFOLIO_UPSTREAM_DEFAULTS.engineeringRfcsRepoName, 'bbcawodu/engineering-rfcs');
  });
});
