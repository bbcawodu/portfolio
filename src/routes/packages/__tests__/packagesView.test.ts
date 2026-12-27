import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BUILD_ONCE_PACKAGES,
  OPENCLIENT_PACKAGES,
  TOTAL_PUBLISHED_PACKAGES,
} from '#dist/index.js';
import { renderPackageCardHtml } from '#dist/features/ecosystem-stats/index.js';
import { renderPublishedPackagesHtml } from '#dist/routes/packages/index.js';

describe('renderPackages', () => {
  it('renders all published package cards with glossary-skip tags', () => {
    const packagesHtml = renderPublishedPackagesHtml();
    for (const pkg of [...BUILD_ONCE_PACKAGES, ...OPENCLIENT_PACKAGES]) {
      assert.ok(packagesHtml.includes(`href="https://www.npmjs.com/package/${pkg.name}"`));
      assert.ok(packagesHtml.includes(`href="${pkg.githubUrl}"`));
    }

    const pkgValueMatches = [...packagesHtml.matchAll(/<span class="pkg-value"([^>]*)>/g)];
    assert.equal(pkgValueMatches.length, TOTAL_PUBLISHED_PACKAGES);
    assert.ok(pkgValueMatches.every((m) => (m[1] ?? '').includes('data-glossary-skip="true"')));

    const firstPkg = BUILD_ONCE_PACKAGES[0];
    assert.ok(firstPkg);
    const dynamicCard = renderPackageCardHtml(firstPkg, false);
    assert.ok(dynamicCard.includes('class="pkg-link-card"'));
    assert.ok(!dynamicCard.includes('class="pkg-link-card reveal"'));
  });
});
