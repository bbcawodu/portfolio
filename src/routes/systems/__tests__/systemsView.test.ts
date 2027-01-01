import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  OPENCLIENT_PACKAGE_COUNT,
  PORTFOLIO_SYSTEMS,
} from '#dist/index.js';
import {
  renderSystemsCardsHtml,
  renderSystemsPage,
} from '#dist/routes/systems/index.js';
import { renderLiveAwsJwksBarHtml } from '#dist/features/jwks-probe/index.js';

describe('renderSections', () => {
  it('renders all portfolio systems cards with Workbench and Media Composer leading, eager previews, and live AWS JWKS bar', () => {
    assert.equal(PORTFOLIO_SYSTEMS[0]?.id, 'openwebclient');
    assert.equal(PORTFOLIO_SYSTEMS[1]?.id, 'media-composer');
    assert.equal(PORTFOLIO_SYSTEMS[2]?.id, 'healthcare-hipaa-portals');
    assert.equal(PORTFOLIO_SYSTEMS[3]?.id, 'defense-govcloud-fmv');

    const cardsHtml = renderSystemsCardsHtml('/');
    const cardsText = cardsHtml.replace(/<[^>]+>/g, '');

    for (const sys of PORTFOLIO_SYSTEMS) {
      assert.ok(cardsText.includes(sys.title.replace(/&/g, '&amp;')));
    }

    assert.ok(cardsHtml.includes(`OpenClient Component Workbench (<span data-live-stat="owc-wc-count">${OPENCLIENT_CUSTOM_ELEMENT_COUNT}</span> Web Components)`));
    assert.ok(cardsHtml.includes(`625+ test files · <span data-live-stat="owc-pkg-count">${OPENCLIENT_PACKAGE_COUNT}</span> published @openwebclient/* npm packages`));
    assert.ok(cardsHtml.includes('140/140 dual-mode wire'));
    assert.ok(!cardsHtml.includes('PM-0016'));
    assert.ok(cardsHtml.includes('https://github.com/bbcawodu/engineering-rfcs/tree/main/docs/post-mortems'));
    assert.ok(cardsHtml.includes('invariant vs org-recommended vs personal-preference'));
    assert.ok(cardsHtml.includes('transitive surface-impact regression gates'));
    assert.ok(!/<a class="sys-preview"[\s\S]*?loading="lazy"/.test(cardsHtml));

    const jwksBar = renderLiveAwsJwksBarHtml();
    assert.ok(jwksBar.includes('id="btn-verify-aws-jwks"'));
    assert.ok(jwksBar.includes('id="aws-jwks-status"'));

    const systemsPageHtml = renderSystemsPage('/');
    assert.ok(systemsPageHtml.includes('Clean-Room Independence Notice:'));
    assert.ok(systemsPageHtml.includes('https://github.com/bbcawodu/portfolio/blob/main/PROVENANCE.md'));
  });
});
