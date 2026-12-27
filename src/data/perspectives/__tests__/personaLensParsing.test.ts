import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  PERSONA_LENS_ORDER,
  parsePersonaLens,
} from '../../../../dist-lib/data/perspectives/personaLensParsing.js';

describe('personaLensParsing', () => {
  it('parses canonical lens IDs and outreach aliases case-insensitively and handles invalid input', () => {
    assert.equal(PERSONA_LENS_ORDER.length, 7);
    assert.deepEqual(PERSONA_LENS_ORDER, [
      'default',
      'designer',
      'engineer',
      'manager',
      'executive',
      'founder',
      'researcher',
    ]);

    assert.equal(parsePersonaLens('cto'), 'executive');
    assert.equal(parsePersonaLens(' CTO '), 'executive');
    assert.equal(parsePersonaLens('founder-ceo'), 'founder');
    assert.equal(parsePersonaLens('academic-researcher'), 'researcher');
    assert.equal(parsePersonaLens('em-pm'), 'manager');
    assert.equal(parsePersonaLens('product-designer'), 'designer');
    assert.equal(parsePersonaLens('staff-engineer'), 'engineer');
    assert.equal(parsePersonaLens('all'), 'default');
    assert.equal(parsePersonaLens('unknown-role'), null);
    assert.equal(parsePersonaLens(''), null);
    assert.equal(parsePersonaLens(null), null);
    assert.equal(parsePersonaLens(undefined), null);
  });
});
