import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_REPO_SCAFFOLDS } from '../governanceRepoScaffolds.ts';

describe('governanceRepoScaffolds', () => {
  it('declares valid buildOnceDelivery, rfcCompliance, ticketSync, and PR template scaffolds', () => {
    const delivery = PORTFOLIO_REPO_SCAFFOLDS.workflows?.buildOnceDelivery;
    assert.equal(delivery?.enabled, true);
    assert.equal(delivery?.distDir, 'dist');
    assert.equal(delivery?.requireTicket, true);
    assert.equal(delivery?.firebase?.firebaseSiteId, 'bbcawodu-portfolio');
    assert.equal(delivery?.pages?.verifyLiveUrl, 'https://bbcawodu.github.io/portfolio/');

    const rfc = PORTFOLIO_REPO_SCAFFOLDS.workflows?.rfcCompliance;
    assert.equal(rfc?.enabled, true);
    assert.equal(rfc?.allFiles, true);

    const ticketSync = PORTFOLIO_REPO_SCAFFOLDS.workflows?.ticketSync;
    assert.equal(ticketSync?.enabled, true);
    assert.equal(ticketSync?.includePrDelivery, true);

    assert.equal(PORTFOLIO_REPO_SCAFFOLDS.prTemplate?.enabled, true);
    assert.ok(PORTFOLIO_REPO_SCAFFOLDS.prTemplate?.sectionPrompts?.['Testing Instructions']);
    assert.ok(PORTFOLIO_REPO_SCAFFOLDS.prTemplate?.sectionPrompts?.['Before & After Visual Evidence']);
  });
});
