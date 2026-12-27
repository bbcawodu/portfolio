import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BUILD_ONCE_PACKAGES,
  BUILD_ONCE_PACKAGE_COUNT,
  OPENCLIENT_PACKAGES,
  OPENCLIENT_PACKAGE_COUNT,
  TOTAL_PUBLISHED_PACKAGES,
  getPublishedPackage,
  getPublishedPackageVersion,
  npmPackageUrl,
} from '../../../dist-lib/data/packagesData.js';

describe('packagesData', () => {
  it('derives consistent package counts, npm URLs, and lookup helpers', () => {
    assert.equal(BUILD_ONCE_PACKAGE_COUNT, BUILD_ONCE_PACKAGES.length);
    assert.equal(OPENCLIENT_PACKAGE_COUNT, OPENCLIENT_PACKAGES.length);
    assert.equal(TOTAL_PUBLISHED_PACKAGES, BUILD_ONCE_PACKAGE_COUNT + OPENCLIENT_PACKAGE_COUNT);

    assert.equal(npmPackageUrl('@build-once-spa/governance'), 'https://www.npmjs.com/package/@build-once-spa/governance');

    for (const pkg of [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES]) {
      assert.equal(pkg.npmUrl, npmPackageUrl(pkg.name));
      assert.ok(pkg.githubUrl.startsWith('https://github.com/'));
      assert.deepEqual(getPublishedPackage(pkg.name), pkg);
      assert.equal(getPublishedPackageVersion(pkg.name), pkg.version);
    }

    assert.equal(getPublishedPackage('@missing/nonexistent-pkg'), undefined);
    assert.equal(getPublishedPackageVersion('@missing/nonexistent-pkg'), 'latest');
  });
});
