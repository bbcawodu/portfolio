import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_PAGES } from '#dist/app/router/index.js';
import { renderActivePageBody } from '#dist/app/appRoutesRender.js';

describe('renderActivePage', () => {
  it('renders dedicated body HTML for every portfolio route', () => {
    for (const page of PORTFOLIO_PAGES) {
      const body = renderActivePageBody(page.id, '/', false);
      assert.ok(body.length > 200, `Expected non-empty rendered body for ${page.id}`);
    }

    const impactBody = renderActivePageBody('impact', '/', false);
    assert.ok(impactBody.includes('All Sony Streaming (9)'));
    assert.ok(impactBody.includes('id="impact-filter-panel" role="tabpanel" aria-labelledby="impact-filter-tab-all"'));
    assert.ok(impactBody.includes('id="impact-filter-tab-all" aria-controls="impact-filter-panel"'));
    assert.ok(impactBody.includes('id="impact-filter-tab-crunchyroll" aria-controls="impact-filter-panel"'));
    assert.ok(impactBody.includes('id="impact-filter-status" class="filter-status" role="status" aria-live="polite">Showing 9 of 9 deliverables · All Sony Streaming'));
    assert.ok(impactBody.includes('id="impact-filter-empty" class="filter-empty" hidden>No deliverables match this company filter.'));

    const systemsBody = renderActivePageBody('systems', '/', false);
    assert.ok(systemsBody.includes('id="systems-filter-panel" role="tabpanel" aria-labelledby="systems-filter-tab-all"'));
    assert.ok(systemsBody.includes('id="systems-filter-tab-all" aria-controls="systems-filter-panel"'));
    assert.ok(systemsBody.includes('id="systems-filter-tab-streaming" aria-controls="systems-filter-panel"'));
    assert.ok(systemsBody.includes('id="systems-filter-status" class="filter-status" role="status" aria-live="polite">Showing 10 of 10 systems · All'));
    assert.ok(systemsBody.includes('id="systems-filter-empty" class="filter-empty" hidden>No systems match this domain filter.'));
    assert.ok(systemsBody.includes('id="btn-verify-aws-jwks"'));
    assert.ok(renderActivePageBody('tooling', '/', false).includes('@build-once-spa/<wbr>governance'));
    assert.ok(renderActivePageBody('packages', '/', false).includes('data-live-stat="npm-total"'));
    assert.ok(renderActivePageBody('skills', '/', false).includes('class="section-intro contact-intro"'));
  });
});
