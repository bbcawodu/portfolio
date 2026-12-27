import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { persistPersonaLens, resolveInitialPersonaLens } from '#dist/features/persona-lens/index.js';
import { installFakeBrowserGlobals } from '#src/__tests__/domTestHarness.js';

describe('portfolio personaLensState URL & storage precedence', () => {
  it('resolves ?lens=, ?persona=, localStorage fallback, and syncs address bar cleanly', () => {
    const { restore } = installFakeBrowserGlobals('https://bradleyawodu.com/?lens=founder');
    try {
      assert.equal(resolveInitialPersonaLens('?lens=engineer'), 'engineer');
      assert.equal(resolveInitialPersonaLens('?persona=executive'), 'executive');
      assert.equal(resolveInitialPersonaLens(), 'founder');

      persistPersonaLens('engineer');
      assert.match(window.location.href, /\?lens=engineer/);
      assert.doesNotMatch(window.location.href, /persona=/);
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

  it('synchronizes ?lens through the shared query helper while preserving other params, hash, and history state', () => {
    const { restore } = installFakeBrowserGlobals(
      'https://bradleyawodu.com/systems?layout=auto&persona=cto&lens=founder#contact',
    );
    try {
      history.state = { pageId: 'systems' };
      persistPersonaLens('researcher');
      assert.equal(window.location.search, '?layout=auto&lens=researcher');
      assert.equal(window.location.hash, '#contact');
      assert.deepEqual(history.state, { pageId: 'systems' });

      persistPersonaLens('default');
      assert.equal(window.location.search, '?layout=auto');
      assert.equal(resolveInitialPersonaLens('?lens=cto&persona=founder'), 'executive');
      assert.equal(resolveInitialPersonaLens('?persona=founder-ceo'), 'founder');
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
