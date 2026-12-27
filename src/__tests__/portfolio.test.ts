import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PORTFOLIO_PAGES,
  buildPortfolioHref,
  getAdjacentPages,
  resolvePortfolioRoute,
} from '../../dist-lib/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');

interface ProductSpecFile {
  schemaVersion: string;
  product: string;
  surfaces: string[];
  invariants: Array<{
    id: string;
    category: string;
    title: string;
    contract: string;
    blocking?: boolean;
    verification?: { testFile: string; testTag?: string };
  }>;
}

describe('portfolio root router, dist bundle contract & product spec parity', () => {
  it('[SPEC-BIZ-001] resolves routes cleanly across root /, subpaths, and offline file:// hashes', () => {
    assert.equal(PORTFOLIO_PAGES.length, 6);
    assert.equal(resolvePortfolioRoute('/', '', '/'), 'home');
    assert.equal(resolvePortfolioRoute('/impact', '', '/'), 'impact');
    assert.equal(resolvePortfolioRoute('/previews/pr-42/systems', '', '/previews/pr-42'), 'systems');
    assert.equal(resolvePortfolioRoute('/opt/site/index.html', '#/packages', ''), 'packages');
    assert.equal(resolvePortfolioRoute('/unknown-page', '', '/'), 'home');
    assert.equal(buildPortfolioHref('impact', '/previews/pr-42', false), '/previews/pr-42/impact');
    assert.equal(buildPortfolioHref('skills', '', true), '#/skills');
    assert.equal(buildPortfolioHref('home', '', true), '#/');

    const first = getAdjacentPages('home');
    assert.equal(first.prev, null);
    assert.equal(first.next?.id, 'impact');
    assert.equal(first.total, 6);
    const last = getAdjacentPages('skills');
    assert.equal(last.next, null);
    assert.equal(last.prev?.id, 'packages');
  });

  it('[SPEC-BIZ-001] emits a host-neutral dist/ bundle (no .nojekyll) with runtime bootstrap and version.json', async () => {
    const distDir = path.join(REPO_ROOT, 'dist');
    const indexHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
    const hashed = /assets\/portfolio\.([A-Za-z0-9_-]{8})\.js/.exec(indexHtml);

    assert.ok(hashed?.[0], 'Expected content-hashed assets/portfolio.<hash>.js in dist/index.html');
    assert.ok(indexHtml.includes('__BUILD_ONCE_RESOLVE_ASSET__'), 'Expected build-once runtime bootstrap');
    await fs.access(path.join(distDir, hashed[0]));
    await fs.access(path.join(distDir, 'bradley-awodu-principal-brief.pdf'));
    await fs.access(path.join(distDir, 'og-preview.jpg'));

    assert.ok(indexHtml.includes('property="og:image" content="https://bradleyawodu.com/og-preview.jpg"'));
    assert.ok(indexHtml.includes('property="og:image:width" content="1200"'));
    assert.ok(indexHtml.includes('property="og:image:height" content="630"'));
    assert.ok(indexHtml.includes('<style id="portfolio-critical-css">'));
    assert.ok(indexHtml.indexOf('<style id="portfolio-critical-css">') < indexHtml.indexOf('</head>'));
    assert.ok(indexHtml.includes('#0b0c10') && indexHtml.includes('#fafafa'));
    assert.ok(!indexHtml.includes('Loading Bradley Awodu...'));
    await assert.rejects(() => fs.access(path.join(distDir, '.nojekyll')));

    const version = JSON.parse(await fs.readFile(path.join(distDir, 'version.json'), 'utf8')) as {
      appName?: string;
    };
    assert.equal(version.appName, 'bradley-awodu-portfolio');
  });

  it('binds every blocking RFC-005 spec/product-spec.json invariant 1:1 to an active test assertion', async () => {
    const raw = await fs.readFile(path.join(REPO_ROOT, 'spec', 'product-spec.json'), 'utf8');
    const spec = JSON.parse(raw) as ProductSpecFile;

    assert.equal(spec.schemaVersion, '1.0');
    assert.ok(spec.invariants.length >= 5 && spec.invariants.length <= 15);

    const seenIds = new Set<string>();
    for (const inv of spec.invariants) {
      assert.match(inv.id, /^SPEC-(VIS|LAY|INT|BIZ|PERF)-/);
      assert.ok(!seenIds.has(inv.id), `Duplicate invariant id ${inv.id}`);
      seenIds.add(inv.id);

      if (inv.blocking !== false) {
        assert.ok(inv.verification?.testFile, `Blocking invariant ${inv.id} must declare verification.testFile`);
        const testSrc = await fs.readFile(path.join(REPO_ROOT, inv.verification.testFile), 'utf8');
        const expectedTag = `[${inv.verification.testTag ?? inv.id}]`;
        assert.ok(
          testSrc.includes(expectedTag),
          `Expected ${expectedTag} assertion inside ${inv.verification.testFile}`,
        );
      }
    }
  });
});
