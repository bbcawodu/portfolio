import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  OPENCLIENT_CUSTOM_ELEMENT_COUNT,
  PORTFOLIO_SYSTEMS,
} from '#dist/index.js';
import { renderSystemsCardsHtml } from '#dist/routes/systems/index.js';
import { renderLiveAwsJwksBarHtml } from '#dist/features/jwks-probe/index.js';

describe('renderSections', () => {
  it('renders all portfolio systems cards, eager previews, and live AWS JWKS verification bar', () => {
    const cardsHtml = renderSystemsCardsHtml('/');
    const cardsText = cardsHtml.replace(/<[^>]+>/g, '');

    for (const sys of PORTFOLIO_SYSTEMS) {
      assert.ok(cardsText.includes(sys.title.replace(/&/g, '&amp;')));
    }

    assert.ok(cardsHtml.includes(`OpenClient Component Workbench (${OPENCLIENT_CUSTOM_ELEMENT_COUNT} Web Components)`));
    assert.ok(cardsHtml.includes('140/140 dual-mode wire'));
    assert.ok(!/<a class="sys-preview"[\s\S]*?loading="lazy"/.test(cardsHtml));

    const jwksBar = renderLiveAwsJwksBarHtml();
    assert.ok(jwksBar.includes('id="btn-verify-aws-jwks"'));
    assert.ok(jwksBar.includes('id="aws-jwks-status"'));
  });
});
