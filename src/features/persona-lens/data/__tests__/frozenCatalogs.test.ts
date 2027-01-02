import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PERSONA_HERO_LENSES, buildPersonaHeroLenses } from '../personaHeroData.ts';
import { ROLE_PERSPECTIVES, buildRolePerspectives } from '../perspectivesData.ts';

describe('frozen persona-lens editorial data catalogs', () => {
  it('deep-freezes PERSONA_HERO_LENSES and nested metrics/CTAs', () => {
    const lenses = buildPersonaHeroLenses();
    assert.equal(Object.isFrozen(PERSONA_HERO_LENSES), true);
    assert.equal(Object.isFrozen(lenses), true);

    for (const lens of Object.values(lenses)) {
      assert.equal(Object.isFrozen(lens), true);
      assert.equal(Object.isFrozen(lens.primaryCta), true);
      assert.equal(Object.isFrozen(lens.metrics), true);
      for (const metric of lens.metrics) {
        assert.equal(Object.isFrozen(metric), true);
      }
    }
  });

  it('deep-freezes ROLE_PERSPECTIVES and nested bullets/metrics', () => {
    const entries = buildRolePerspectives();
    assert.equal(Object.isFrozen(ROLE_PERSPECTIVES), true);
    assert.equal(Object.isFrozen(entries), true);

    for (const entry of entries) {
      assert.equal(Object.isFrozen(entry), true);
      assert.equal(Object.isFrozen(entry.bullets), true);
      assert.equal(Object.isFrozen(entry.metrics), true);
      for (const metric of entry.metrics) {
        assert.equal(Object.isFrozen(metric), true);
      }
    }
  });
});
