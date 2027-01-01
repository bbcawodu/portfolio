import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ARIA_ATTR,
  KEYBOARD_KEY,
  isAriaAttr,
  isKeyboardKey,
} from '../domConstants.ts';

describe('domConstants', () => {
  it('freezes ARIA_ATTR and validates managed ARIA attributes', () => {
    assert.equal(Object.isFrozen(ARIA_ATTR), true);
    assert.equal(ARIA_ATTR.selected, 'aria-selected');
    assert.equal(ARIA_ATTR.expanded, 'aria-expanded');
    assert.equal(ARIA_ATTR.hidden, 'aria-hidden');
    assert.equal(ARIA_ATTR.labelledby, 'aria-labelledby');
    assert.equal(isAriaAttr('aria-selected'), true);
    assert.equal(isAriaAttr('aria-expanded'), true);
    assert.equal(isAriaAttr('aria-label'), false);
    assert.equal(isAriaAttr(42), false);
  });

  it('freezes KEYBOARD_KEY and validates supported key discriminants', () => {
    assert.equal(Object.isFrozen(KEYBOARD_KEY), true);
    assert.equal(KEYBOARD_KEY.escape, 'Escape');
    assert.equal(KEYBOARD_KEY.tab, 'Tab');
    assert.equal(isKeyboardKey('Escape'), true);
    assert.equal(isKeyboardKey('ArrowRight'), true);
    assert.equal(isKeyboardKey('Home'), true);
    assert.equal(isKeyboardKey('Enter'), false);
    assert.equal(isKeyboardKey(null), false);
  });
});
