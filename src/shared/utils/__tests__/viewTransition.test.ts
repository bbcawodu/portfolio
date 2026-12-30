import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { runViewTransition } from '#dist/shared/utils/viewTransition.js';
import { installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('runViewTransition', () => {
  it('runs synchronously when startViewTransition is unavailable or reduced motion is preferred', () => {
    const { restore } = installFakeBrowserGlobals();
    try {
      let count = 0;
      const res = runViewTransition(() => {
        count += 1;
      });
      assert.equal(res, null);
      assert.equal(count, 1);

      let vtCalls = 0;
      Object.defineProperty(globalThis.document, 'startViewTransition', {
        value: (cb: () => void) => {
          vtCalls += 1;
          cb();
          return { finished: Promise.resolve() };
        },
        configurable: true,
      });

      const activeHandle = runViewTransition(() => {
        count += 1;
      }, { rootClass: 'vt-test' });
      assert.ok(activeHandle !== null);
      assert.equal(vtCalls, 1);
      assert.equal(count, 2);
    } finally {
      restore();
    }
  });
});
