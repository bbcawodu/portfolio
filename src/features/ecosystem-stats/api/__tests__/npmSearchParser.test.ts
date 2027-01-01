import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  collectDiscoveredPackages,
  collectPackageVersions,
  isTrackedPackageName,
} from '#dist/features/ecosystem-stats/api/npmSearchParser.js';

describe('npmSearchParser', () => {
  it('returns undefined when npm search payloads are empty or missing tracked packages', () => {
    assert.equal(collectPackageVersions(null, null), undefined);
    assert.equal(collectDiscoveredPackages(null, null), undefined);
    assert.equal(collectPackageVersions({ objects: [{ package: { name: 'untracked-pkg', version: '1.0.0' } }] }, null), undefined);
  });

  it('collects frozen tracked package versions and normalized package metadata records', () => {
    const bos = {
      objects: [
        {
          package: {
            name: '@build-once-spa/vite',
            version: '0.1.1',
            description: 'Vite adapter',
            links: {
              npm: 'https://www.npmjs.com/package/@build-once-spa/vite',
              repository: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
            },
          },
        },
      ],
    };
    const owc = {
      objects: [
        { package: { name: '@openwebclient/ui-kit', version: '0.1.17' } },
        { package: { name: 'shared-browser-client-components', version: '0.1.21' } },
      ],
    };

    const versions = collectPackageVersions(bos, owc);
    assert.deepEqual(versions, {
      '@build-once-spa/vite': '0.1.1',
      '@openwebclient/ui-kit': '0.1.17',
      'shared-browser-client-components': '0.1.21',
    });

    const discovered = collectDiscoveredPackages(bos, owc);
    assert.equal(discovered?.length, 3);
    assert.equal(discovered?.[0]?.name, '@build-once-spa/vite');
    assert.equal(discovered?.[1]?.npmUrl, 'https://www.npmjs.com/package/@openwebclient/ui-kit');
    assert.match(discovered?.[1]?.githubUrl ?? '', /^https:\/\/github\.com\//);
  });

  it('validates tracked npm package names via isTrackedPackageName', () => {
    assert.equal(isTrackedPackageName('@build-once-spa/governance'), true);
    assert.equal(isTrackedPackageName('@openwebclient/ui-chrome'), true);
    assert.equal(isTrackedPackageName('shared-browser-client-components'), true);
    assert.equal(isTrackedPackageName('lodash'), false);
    assert.equal(isTrackedPackageName(''), false);
  });
});
