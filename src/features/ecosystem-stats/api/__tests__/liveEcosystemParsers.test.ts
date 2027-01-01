import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  parseCachedEcosystemSnapshot,
  parseNpmSearchResponse,
  parseRfcManifestPayload,
} from '#dist/features/ecosystem-stats/api/liveEcosystemParsers.js';

describe('liveEcosystemParsers', () => {
  it('validates malformed RFC, npm search, and cached snapshot payloads without throws', () => {
    assert.equal(parseRfcManifestPayload(null), null);
    assert.equal(parseRfcManifestPayload({ rules: [] }), null);
    assert.deepEqual(parseRfcManifestPayload({ version: 'v2.49', rules: [null, { rfc: 'RFC-001' }] }), {
      version: 'v2.49',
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
          executableRuleCount: 98,
          latestManifestVersion: 'v2.49',
          packageVersions: {
            '@build-once-spa/vite': '0.1.1',
            'untracked-pkg': '9.9.9',
          },
          discoveredPackages: [
            {
              name: '@build-once-spa/vite',
              version: '0.1.1',
              description: 'Vite plugin',
              npmUrl: 'https://www.npmjs.com/package/@build-once-spa/vite',
              githubUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
            },
            {
              name: 'untracked-pkg',
              version: '9.9.9',
              description: 'Ignored',
              npmUrl: 'https://www.npmjs.com/package/untracked-pkg',
              githubUrl: 'https://github.com/example/untracked',
            },
          ],
        },
      }),
      2000,
      1000,
    );
    assert.ok(validCached);
    assert.equal(validCached.latestManifestVersion, 'v2.49');
    assert.deepEqual(validCached.packageVersions, { '@build-once-spa/vite': '0.1.1' });
    assert.equal(Object.isFrozen(validCached.packageVersions), true);
    assert.equal(validCached.discoveredPackages?.length, 1);
  });
});
