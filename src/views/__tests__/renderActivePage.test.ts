import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_PAGES } from '../../../dist-lib/router/index.js';
import { renderActivePageBody } from '../../../dist-lib/views/renderActivePage.js';

describe('renderActivePage', () => {
  it('renders dedicated body HTML for every portfolio route', () => {
    for (const page of PORTFOLIO_PAGES) {
      const body = renderActivePageBody(page.id, '/', false);
      assert.ok(body.length > 200, `Expected non-empty rendered body for ${page.id}`);
    }

    assert.ok(renderActivePageBody('impact', '/', false).includes('All Sony Streaming (9)'));
    assert.ok(renderActivePageBody('systems', '/', false).includes('id="btn-verify-aws-jwks"'));
    assert.ok(renderActivePageBody('tooling', '/', false).includes('@build-once-spa/<wbr>governance'));
    assert.ok(renderActivePageBody('packages', '/', false).includes('data-live-stat="npm-total"'));
    assert.ok(renderActivePageBody('skills', '/', false).includes('class="section-intro contact-intro"'));
  });
});
