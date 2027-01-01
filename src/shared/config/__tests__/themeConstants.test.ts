import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  THEME_ATTR,
  THEME_POLARITY,
  isThemeAttr,
  isThemePolarity,
} from '../themeConstants.ts';

describe('themeConstants', () => {
  it('freezes THEME_POLARITY and validates polarity values', () => {
    assert.equal(Object.isFrozen(THEME_POLARITY), true);
    assert.equal(THEME_POLARITY.light, 'light');
    assert.equal(THEME_POLARITY.dark, 'dark');
    assert.equal(isThemePolarity('light'), true);
    assert.equal(isThemePolarity('dark'), true);
    assert.equal(isThemePolarity('midnight'), false);
    assert.equal(isThemePolarity(null), false);
  });

  it('freezes THEME_ATTR and validates theme attribute names', () => {
    assert.equal(Object.isFrozen(THEME_ATTR), true);
    assert.equal(THEME_ATTR.polarity, 'data-theme');
    assert.equal(THEME_ATTR.preset, 'data-theme-preset');
    assert.equal(isThemeAttr('data-theme'), true);
    assert.equal(isThemeAttr('data-theme-preset'), true);
    assert.equal(isThemeAttr('class'), false);
    assert.equal(isThemeAttr(undefined), false);
  });
});
