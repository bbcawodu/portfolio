import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

import {
  PORTFOLIO_PAGES,
  createPortfolioRouter,
  getAdjacentPages,
  resolvePortfolioHref,
  resolvePortfolioPageId,
} from '#dist/index.js';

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

    const rootRouter = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/' } },
    });
    assert.equal(resolvePortfolioPageId(rootRouter.resolveCurrent()), 'home');

    const impactRouter = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/impact' } },
    });
    assert.equal(resolvePortfolioPageId(impactRouter.resolveCurrent()), 'impact');

    const subpathRouter = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/previews/pr-42/systems' } },
    });
    assert.equal(subpathRouter.basePath, '/previews/pr-42');
    assert.equal(resolvePortfolioPageId(subpathRouter.resolveCurrent()), 'systems');
    assert.equal(subpathRouter.resolveHref('/impact'), '/previews/pr-42/impact');

    const fileRouter = createPortfolioRouter({
      runtimeGlobal: {
        location: { protocol: 'file:', pathname: '/opt/site/index.html', hash: '#/packages' },
      },
    });
    assert.equal(fileRouter.historyMode, 'hash');
    assert.equal(resolvePortfolioPageId(fileRouter.resolveCurrent()), 'packages');
    assert.equal(fileRouter.resolveHref('/skills'), '#/skills');
    assert.equal(fileRouter.resolveHref('/'), '#/');

    const unknownRouter = createPortfolioRouter({
      runtimeGlobal: { location: { protocol: 'https:', pathname: '/unknown-page' } },
    });
    assert.equal(resolvePortfolioPageId(unknownRouter.resolveCurrent()), 'home');

    assert.equal(resolvePortfolioHref('impact', '/previews/pr-42', false), '/previews/pr-42/impact');
    assert.equal(resolvePortfolioHref('skills', '', true), '#/skills');
    assert.equal(resolvePortfolioHref('home', '', true), '#/');

    const first = getAdjacentPages('home');
    assert.equal(first.prev, null);
    assert.equal(first.next?.id, 'impact');
    assert.equal(first.total, 6);
    const last = getAdjacentPages('skills');
    assert.equal(last.next, null);
    assert.equal(last.prev?.id, 'packages');
  });

  it('[SPEC-BIZ-001] emits a host-neutral dist/ bundle (no .nojekyll) with runtime bootstrap and version.json', async () => {
    const repoDistDir = path.join(REPO_ROOT, 'dist');
    let distDir = repoDistDir;
    let tempDir: string | null = null;

    try {
      await fs.access(path.join(repoDistDir, 'index.html'));
    } catch {
      tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-dist-test-'));
      distDir = tempDir;
      await execFileAsync('npx', ['vite', 'build', '--outDir', tempDir], { cwd: REPO_ROOT });
    }

    try {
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
      assert.ok(indexHtml.includes('data-boot-shell'));
      assert.ok(indexHtml.includes('buildOnceBootReveal'));
      assert.ok(indexHtml.includes('ba-portfolio-theme'));
      assert.ok(!indexHtml.includes('Loading Bradley Awodu...'));
      await assert.rejects(() => fs.access(path.join(distDir, '.nojekyll')));

      const versionPath = tempDir
        ? path.join(repoDistDir, 'version.json')
        : path.join(distDir, 'version.json');
      const version = JSON.parse(await fs.readFile(versionPath, 'utf8')) as {
        appName?: string;
      };
      assert.equal(version.appName, 'bradley-awodu-portfolio');
    } finally {
      if (tempDir) await fs.rm(tempDir, { recursive: true, force: true });
    }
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
