import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { SHELL_CHROME_EVENT, SHELL_CHROME_KEY } from '../shellChromeConstants.ts';
import { TABLIST_SELECTOR } from '../tablistConstants.ts';

describe('app controller UI constants', () => {
  it('freezes TABLIST_SELECTOR with non-empty CSS selectors', () => {
    assert.equal(Object.isFrozen(TABLIST_SELECTOR), true);
    for (const selector of Object.values(TABLIST_SELECTOR)) {
      assert.equal(typeof selector, 'string');
      assert.ok(selector.length > 0);
    }
  });

  it('freezes SHELL_CHROME_EVENT and SHELL_CHROME_KEY with non-empty values', () => {
    assert.equal(Object.isFrozen(SHELL_CHROME_EVENT), true);
    assert.equal(Object.isFrozen(SHELL_CHROME_KEY), true);
    assert.equal(SHELL_CHROME_EVENT.navigate, 'sbc-navigate');
    assert.equal(SHELL_CHROME_EVENT.keydown, 'keydown');
    assert.equal(SHELL_CHROME_KEY.inspectorLower, 'd');
    assert.equal(SHELL_CHROME_KEY.inspectorUpper, 'D');
    for (const eventName of Object.values(SHELL_CHROME_EVENT)) {
      assert.equal(typeof eventName, 'string');
      assert.ok(eventName.length > 0);
    }
  });
});
