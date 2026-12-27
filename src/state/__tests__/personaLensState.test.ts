import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { persistPersonaLens, resolveInitialPersonaLens } from '../../../dist-lib/state/index.js';
import { installFakeBrowserGlobals } from '../../controllers/__tests__/domTestHarness.ts';

describe('portfolio personaLensState URL & storage precedence', () => {
  it('resolves ?lens=, ?persona=, localStorage fallback, and syncs address bar cleanly', () => {
    const { restore } = installFakeBrowserGlobals('https://bradleyawodu.com/?lens=founder');
    try {
      assert.equal(resolveInitialPersonaLens('?lens=engineer'), 'engineer');
      assert.equal(resolveInitialPersonaLens('?persona=executive'), 'executive');
      assert.equal(resolveInitialPersonaLens(), 'founder');

      persistPersonaLens('engineer');
      assert.match(window.location.href, /\?lens=engineer/);
      assert.equal(resolveInitialPersonaLens('?lens=unknown'), 'engineer');

      persistPersonaLens('default');
      assert.doesNotMatch(window.location.href, /\?lens=/);
      assert.equal(resolveInitialPersonaLens(), 'default');
      assert.equal(resolveInitialPersonaLens('?lens=cto'), 'executive');
      assert.equal(resolveInitialPersonaLens('?persona=founder-ceo'), 'founder');
      assert.equal(resolveInitialPersonaLens('?lens=nonexistent'), 'default');
    } finally {
      restore();
    }
  });

  it('skips history mutation cleanly on file:// packaged runtimes', () => {
    const { restore } = installFakeBrowserGlobals('file:///opt/app/index.html');
    try {
      persistPersonaLens('founder');
      assert.equal(window.location.href, 'file:///opt/app/index.html');
    } finally {
      restore();
    }
  });
});
