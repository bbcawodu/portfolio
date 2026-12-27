import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  parseCachedEcosystemSnapshot,
  parseNpmSearchResponse,
  parseRfcManifestPayload,
} from '../../../dist-lib/api/liveEcosystemParsers.js';

describe('liveEcosystemParsers', () => {
  it('validates malformed RFC, npm search, and cached snapshot payloads without throws', () => {
    assert.equal(parseRfcManifestPayload(null), null);
    assert.equal(parseRfcManifestPayload({ rules: [] }), null);
    assert.deepEqual(parseRfcManifestPayload({ version: 'v2.48', rules: [null, { rfc: 'RFC-001' }] }), {
      version: 'v2.48',
      rules: [{}, { rfc: 'RFC-001' }],
    });

    assert.equal(parseNpmSearchResponse({}), null);
    const parsedSearch = parseNpmSearchResponse({
      objects: [null, { package: { name: '@build-once-spa/vite', links: { npm: 'https://www.npmjs.com/package/@build-once-spa/vite' } } }],
    });
    assert.ok(parsedSearch);
    assert.equal(parsedSearch.objects?.length, 2);

    assert.equal(parseCachedEcosystemSnapshot('not-json', 2000, 1000), null);
    assert.equal(parseCachedEcosystemSnapshot(JSON.stringify({ savedAt: 100, data: {} }), 5000, 1000), null);

    const validCached = parseCachedEcosystemSnapshot(
      JSON.stringify({
        savedAt: 1500,
        data: {
          activeRfcCount: 7,
          executableRuleCount: 90,
          latestManifestVersion: 'v2.48',
          packageVersions: { '@build-once-spa/vite': '0.1.1' },
          discoveredPackages: [
            {
              name: '@build-once-spa/vite',
              version: '0.1.1',
              description: 'Vite plugin',
              npmUrl: 'https://www.npmjs.com/package/@build-once-spa/vite',
              githubUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
            },
          ],
        },
      }),
      2000,
      1000,
    );
    assert.ok(validCached);
    assert.equal(validCached.latestManifestVersion, 'v2.48');
    assert.equal(validCached.discoveredPackages?.length, 1);
  });
});
