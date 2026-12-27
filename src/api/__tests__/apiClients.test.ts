import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { describe, it } from 'node:test';

import {
  DEFAULT_AWS_JWKS_URL,
  extractJwksKeys,
  fetchLiveEcosystemSnapshot,
  fetchVersionManifest,
  probeAwsJwksEndpoint,
} from '../../../dist-lib/api/index.js';
import {
  parseCachedEcosystemSnapshot,
  parseNpmSearchResponse,
  parseRfcManifestPayload,
} from '../../../dist-lib/api/liveEcosystemParsers.js';
import {
  collectDiscoveredPackages,
  collectPackageVersions,
} from '../../../dist-lib/api/npmSearchParser.js';

describe('portfolio API clients & upstream payload parsers', () => {
  it('[SPEC-BIZ-001] parses raw RFC 7517 { keys }, API Gateway envelopes, and HTTP error responses', async () => {
    assert.match(DEFAULT_AWS_JWKS_URL, /^https:\/\//);
    assert.equal(extractJwksKeys(null).length, 0);
    assert.equal(
      extractJwksKeys({ keys: [{ kid: 'raw-kid-1', kty: 'EC', crv: 'P-256', alg: 'ES256' }] }).length,
      1,
    );
    assert.equal(
      extractJwksKeys({
        data: { keys: [{ kid: 'wrapped-kid-1', kty: 'EC', crv: 'P-256', alg: 'ES256' }] },
      }).length,
      1,
    );

    const server = http.createServer((req, res) => {
      if (req.url === '/error') {
        res.writeHead(503, { 'Content-Type': 'text/plain' });
        res.end('unavailable');
        return;
      }
      if (req.url === '/empty') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ keys: [] }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      if (req.url === '/wrapped') {
        res.end(
          JSON.stringify({
            code: 200,
            type: 'Success',
            data: { keys: [{ kid: 'kms-es256-wrapped', kty: 'EC', crv: 'P-256', alg: 'ES256' }] },
          }),
        );
        return;
      }
      res.end(JSON.stringify({ keys: [{ kid: 'kms-es256-raw', kty: 'EC', crv: 'P-256', alg: 'ES256' }] }));
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Expected TCP port');
    const { port }: AddressInfo = address;

    try {
      const rawRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/raw`);
      assert.equal(rawRes.ok, true);
      assert.equal(rawRes.kid, 'kms-es256-raw');

      const wrappedRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/wrapped`);
      assert.equal(wrappedRes.ok, true);
      assert.equal(wrappedRes.kid, 'kms-es256-wrapped');

      const errRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/error`);
      assert.equal(errRes.ok, false);
      assert.equal(errRes.errorMessage, 'HTTP 503');

      const emptyRes = await probeAwsJwksEndpoint(`http://127.0.0.1:${port}/empty`);
      assert.equal(emptyRes.ok, false);
      assert.equal(emptyRes.errorMessage, 'No active JWK returned');
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  it('fetches and parses version.json manifests cleanly with fail-soft fallbacks', async () => {
    const server = http.createServer((req, res) => {
      if (req.url === '/ok') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ commitSha: 'abc12345', releaseId: 'sha-abc12345' }));
        return;
      }
      if (req.url === '/primitive') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify('not-an-object'));
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Expected TCP port');

    try {
      const ok = await fetchVersionManifest(`http://127.0.0.1:${address.port}/ok`);
      assert.deepEqual(ok, { commitSha: 'abc12345', releaseId: 'sha-abc12345' });
      assert.equal(await fetchVersionManifest(`http://127.0.0.1:${address.port}/primitive`), null);
      assert.equal(await fetchVersionManifest(`http://127.0.0.1:${address.port}/missing`), null);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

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

  it('validates malformed JSON payloads without throws', () => {
    assert.equal(parseRfcManifestPayload(null), null);
    assert.equal(parseRfcManifestPayload({ rules: [] }), null);
    assert.ok(parseRfcManifestPayload({ rules: [null, { rfc: 'RFC-001' }] }));
    assert.equal(parseNpmSearchResponse({}), null);
    assert.ok(
      parseNpmSearchResponse({
        objects: [null, { package: { name: '@build-once-spa/vite', links: { npm: 'n' } } }],
      }),
    );
    assert.equal(parseCachedEcosystemSnapshot('not-json', 2000, 1000), null);
    assert.equal(parseCachedEcosystemSnapshot(JSON.stringify({ savedAt: 100, data: {} }), 5000, 1000), null);
    assert.equal(collectPackageVersions(null, null), undefined);
    assert.equal(collectDiscoveredPackages(null, null), undefined);
  });
});
