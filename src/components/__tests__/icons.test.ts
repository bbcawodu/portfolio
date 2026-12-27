import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { PORTFOLIO_ICONS, renderSkillIconSvg } from '../../../dist-lib/components/icons.js';

describe('icons', () => {
  it('renders accessible aria-hidden monochrome SVG icons with zero emojis', () => {
    const keys = Object.keys(PORTFOLIO_ICONS);
    assert.ok(keys.length >= 10);

    for (const iconMarkup of Object.values(PORTFOLIO_ICONS)) {
      assert.ok(iconMarkup.startsWith('<svg '));
      assert.ok(iconMarkup.includes('aria-hidden="true"'));
      assert.ok(!/[\u{1F300}-\u{1FAFF}]/u.test(iconMarkup));
    }

    assert.equal(renderSkillIconSvg('shield'), PORTFOLIO_ICONS.shield);
  });
});
