import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { LATEST_RFC_MANIFEST_VERSION } from '#src/shared/data/ecosystemStats.js';
import { syncPackagesFile, syncStatsFile } from '../syncEcosystemFiles.ts';

describe('syncEcosystemFiles', () => {
  it('detects package version drift and upstream RFC stats changes in checkOnly mode', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (input: string | URL | Request) => {
      const url = String(input);
      if (url.includes('rfc-manifest.json')) {
        return new Response(
          JSON.stringify({ version: 'v2.99', rules: [{ rfc: 'RFC-001' }, { rfc: 'RFC-004' }] }),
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
      const pkgDrift = await syncPackagesFile(true);
      assert.ok(pkgDrift.some((entry) => entry.includes('@build-once-spa/governance') && entry.includes('9.9.9')));

      const statsDrift = await syncStatsFile(true);
      assert.equal(statsDrift.length, 1);
      assert.match(statsDrift[0] ?? '', /v2\.99/);
      assert.notEqual(LATEST_RFC_MANIFEST_VERSION, 'v2.99');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
