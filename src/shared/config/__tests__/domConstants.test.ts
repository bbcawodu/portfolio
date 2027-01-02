import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  ARIA_ATTR,
  DOM_EVENT,
  DOM_SELECTOR,
  KEYBOARD_KEY,
  isAriaAttr,
  isDomEvent,
  isDomSelector,
  isKeyboardKey,
} from '../domConstants.ts';

describe('domConstants', () => {
  it('freezes ARIA_ATTR and validates managed ARIA attributes', () => {
    assert.equal(Object.isFrozen(ARIA_ATTR), true);
    assert.equal(ARIA_ATTR.selected, 'aria-selected');
    assert.equal(ARIA_ATTR.expanded, 'aria-expanded');
    assert.equal(ARIA_ATTR.hidden, 'aria-hidden');
    assert.equal(ARIA_ATTR.labelledby, 'aria-labelledby');
    assert.equal(ARIA_ATTR.disabled, 'aria-disabled');
    assert.equal(ARIA_ATTR.checked, 'aria-checked');
    assert.equal(isAriaAttr('aria-selected'), true);
    assert.equal(isAriaAttr('aria-expanded'), true);
    assert.equal(isAriaAttr('aria-disabled'), true);
    assert.equal(isAriaAttr('aria-checked'), true);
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

  it('freezes DOM_SELECTOR and validates shared selector discriminants', () => {
    assert.equal(Object.isFrozen(DOM_SELECTOR), true);
    assert.equal(DOM_SELECTOR.perspectivePanel, '[data-perspective-panel]');
    assert.equal(DOM_SELECTOR.verifyAwsJwksBtn, '#btn-verify-aws-jwks');
    assert.equal(isDomSelector('[data-perspective-panel]'), true);
    assert.equal(isDomSelector('#btn-verify-aws-jwks'), true);
    assert.equal(isDomSelector('#unknown'), false);
    assert.equal(isDomSelector(null), false);
  });

  it('freezes DOM_EVENT and validates shared custom event names', () => {
    assert.equal(Object.isFrozen(DOM_EVENT), true);
    assert.equal(DOM_EVENT.errorRecovery, 'sbc-error-recovery');
    assert.equal(isDomEvent(DOM_EVENT.errorRecovery), true);
    assert.equal(isDomEvent('sbc-unknown-event'), false);
    assert.equal(isDomEvent(undefined), false);
  });
});
