import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PORTFOLIO_PAGES,
  buildPortfolioHref,
  getAdjacentPages,
  resolvePortfolioRoute,
} from '../../../dist-lib/router/index.js';

describe('portfolio SPA router & canonical sitemap', () => {
  it('resolves pathname, subpath, and hash routes deterministically', () => {
    assert.equal(PORTFOLIO_PAGES.length, 6);
    assert.equal(resolvePortfolioRoute('/', '', '/'), 'home');
    assert.equal(resolvePortfolioRoute('/impact/', '', '/'), 'impact');
    assert.equal(resolvePortfolioRoute('/previews/pr-99/tooling', '', '/previews/pr-99'), 'tooling');
    assert.equal(resolvePortfolioRoute('/file/index.html', '#/systems', ''), 'systems');
    assert.equal(resolvePortfolioRoute('/nonexistent', '', '/'), 'home');
  });

  it('builds portable hrefs for root, subpaths, and offline file:// hashes with linear pagination', () => {
    assert.equal(buildPortfolioHref('home', '/', false), '/');
    assert.equal(buildPortfolioHref('packages', '/sub/', false), '/sub/packages');
    assert.equal(buildPortfolioHref('home', '', true), '#/');
    assert.equal(buildPortfolioHref('skills', '', true), '#/skills');

    const middle = getAdjacentPages('systems');
    assert.equal(middle.index, 2);
    assert.equal(middle.prev?.id, 'impact');
    assert.equal(middle.next?.id, 'tooling');
    assert.equal(middle.total, 6);
  });
});
