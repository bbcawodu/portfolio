import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { runSyncEcosystemManifest } from '../sync-ecosystem-manifest.ts';

describe('sync-ecosystem-manifest', () => {
  it('runs in --check mode without mutating files and reports detected upstream drift', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('rfc-manifest.json')) {
        return new Response(
          JSON.stringify({ version: 'v2.99', rules: [{ rfc: 'RFC-001' }] }),
          { status: 200 },
        );
      }
      if (url.includes('post-mortems')) {
        return new Response(JSON.stringify([{ name: 'PM-001.md' }]), { status: 200 });
      }
      if (url.includes('registry.npmjs.org/%40build-once-spa%2Fgovernance')) {
        return new Response(JSON.stringify({ version: '9.9.9' }), { status: 200 });
      }
      return new Response('', { status: 404 });
    }) as typeof fetch;

    try {
      const res = await runSyncEcosystemManifest(['--check']);
      assert.equal(res.checkOnly, true);
      assert.ok(res.drifted.some((entry) => entry.includes('9.9.9')));
      assert.ok(res.drifted.some((entry) => entry.includes('v2.99')));
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
