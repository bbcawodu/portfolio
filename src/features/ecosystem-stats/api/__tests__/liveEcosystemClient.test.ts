import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { fetchLiveEcosystemSnapshot } from '#dist/features/ecosystem-stats/api/liveEcosystemClient.js';

describe('liveEcosystemClient', () => {
  it('hydrates live RFC manifest and npm scope counts with TTL caching and graceful fallbacks', async () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    };
    let fetchCalls = 0;

    const fakeFetch: typeof fetch = async (input) => {
      fetchCalls += 1;
      const url = String(input);
      if (url.includes('rfc-manifest.json')) {
        return new Response(
          JSON.stringify({ version: 'v2.30', rules: [{ rfc: 'RFC-001' }, { rfc: 'RFC-004' }, { rfc: 'RFC-007' }] }),
          { status: 200 },
        );
      }
      if (url.includes('build-once-spa')) {
        return new Response(
          JSON.stringify({
            objects: [
              { package: { name: '@build-once-spa/agentic', version: '0.14.1', description: 'Agentic CLI' } },
              { package: { name: '@build-once-spa/governance', version: '0.17.0', description: 'Governance CLI' } },
              { package: { name: '@build-once-spa/azure-hosting', version: '0.1.0', description: 'Azure adapter.' } },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response(
        JSON.stringify({ objects: [{ package: { name: '@openwebclient/ui-kit', version: '0.1.99' } }] }),
        { status: 200 },
      );
    };

    const first = await fetchLiveEcosystemSnapshot({ fetchFn: fakeFetch, storage: fakeStorage, nowMs: () => 1000 });
    assert.ok(first);
    assert.equal(first.latestManifestVersion, 'v2.30');
    assert.equal(first.totalPublishedPackages, 5);
    assert.equal(fetchCalls, 3);
    assert.deepEqual(
      await fetchLiveEcosystemSnapshot({ fetchFn: fakeFetch, storage: fakeStorage, nowMs: () => 2000 }),
      first,
    );
    assert.equal(fetchCalls, 3);

    const errFetch: typeof fetch = async () => new Response('unavailable', { status: 503 });
    assert.equal(await fetchLiveEcosystemSnapshot({ fetchFn: errFetch, storage: null, nowMs: () => 1000 }), null);

    const netFetch: typeof fetch = async (input) => {
      if (String(input).includes('rfc-manifest.json')) throw new TypeError('network down');
      return new Response(JSON.stringify({ objects: [] }), { status: 200 });
    };
    assert.equal(await fetchLiveEcosystemSnapshot({ fetchFn: netFetch, storage: null, nowMs: () => 1000 }), null);
  });
});
