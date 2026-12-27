import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PERSONA_HERO_LENSES,
  PERSONA_LENS_ORDER,
  ROLE_PERSPECTIVES,
} from '../../../../dist-lib/data/perspectives/index.js';
import { PORTFOLIO_PAGES } from '../../../../dist-lib/router/index.js';

describe('portfolio stakeholder perspectives & hero lenses', () => {
  it('defines complete 7-role hero lenses and stakeholder deep dives', () => {
    const validPages = new Set(PORTFOLIO_PAGES.map((p) => p.id));
    assert.equal(PERSONA_LENS_ORDER.length, 7);

    for (const id of PERSONA_LENS_ORDER) {
      const lens = PERSONA_HERO_LENSES[id];
      assert.equal(lens.metrics.length, 4, `Persona lens ${id} must provide 4 verified metrics`);
      assert.ok(validPages.has(lens.primaryCta.pageId), `Invalid pageId on lens ${id}`);
    }

    assert.equal(ROLE_PERSPECTIVES.length, 7);
    assert.deepEqual(
      ROLE_PERSPECTIVES.map((r) => r.tabLabel),
      ['Default', 'Product Designer', 'Staff Engineer', 'EM / PM', 'CTO', 'Founder / CEO', 'Academic / CS Researcher'],
    );
  });
});
