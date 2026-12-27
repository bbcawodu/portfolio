import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BUILD_ONCE_PACKAGES,
  OPENCLIENT_PACKAGES,
  SELF_TOOLING_STACK,
  TOTAL_PUBLISHED_PACKAGES,
} from '../../../dist-lib/data/index.js';
import {
  renderPackageCardHtml,
  renderPublishedPackagesHtml,
  renderToolingAndRoiHtml,
} from '../../../dist-lib/views/renderPackagesAndTooling.js';

describe('renderPackagesAndTooling', () => {
  it('renders self-tooling stack, ROI rows, and all published package cards with glossary-skip tags', () => {
    const toolingHtml = renderToolingAndRoiHtml();
    for (const tool of SELF_TOOLING_STACK) {
      assert.ok(toolingHtml.includes(tool.pkg) && toolingHtml.includes(`href="${tool.repoUrl}"`));
    }
    assert.ok(toolingHtml.includes('@build-once-spa/<wbr>governance'));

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
