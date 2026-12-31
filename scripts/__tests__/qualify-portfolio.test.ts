import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  PORTFOLIO_QUALIFY_ROUTES,
  PORTFOLIO_QUALIFY_VIEWPORTS,
  buildQualifyArgs,
  resolveDeployCliBin,
  startSpaFallbackServer,
} from '../qualify-portfolio.ts';

describe('qualify-portfolio runner', () => {
  it('prefers DEPLOY_CLI_BIN over local and sibling paths', () => {
    const resolved = resolveDeployCliBin(
      '/repo',
      { DEPLOY_CLI_BIN: '/custom/cli.mjs' },
      (p) => p === '/custom/cli.mjs',
    );
    assert.equal(resolved, '/custom/cli.mjs');
  });

  it('throws when DEPLOY_CLI_BIN points to a missing path', () => {
    assert.throws(
      () => resolveDeployCliBin('/repo', { DEPLOY_CLI_BIN: '/missing/cli.mjs' }, () => false),
      /DEPLOY_CLI_BIN does not exist/,
    );
  });

  it('falls back to local node_modules/.bin/build-once-spa before sibling checkout', () => {
    const localBin = path.join('/repo', 'node_modules', '.bin', 'build-once-spa');
    const resolved = resolveDeployCliBin('/repo', {}, (p) => p === localBin);
    assert.equal(resolved, localBin);
  });

  it('builds qualify CLI args with all 6 routes and 3 viewports', () => {
    const args = buildQualifyArgs('http://127.0.0.1:4123', '/repo/dist', ['--json']);
    assert.equal(args[0], 'qualify');
    assert.ok(args.includes('--url'));
    assert.ok(args.includes('http://127.0.0.1:4123'));
    assert.ok(args.includes(PORTFOLIO_QUALIFY_ROUTES.join(',')));
    assert.ok(args.includes(PORTFOLIO_QUALIFY_VIEWPORTS.join(',')));
    assert.ok(args.includes('--json'));
  });

  it('serves static files, falls back to index.html for SPA routes, and 404s missing assets', async () => {
    const tmpDir = await fsp.mkdtemp(path.join(os.tmpdir(), 'portfolio-qualify-test-'));
    try {
      await fsp.mkdir(path.join(tmpDir, 'assets'), { recursive: true });
      await fsp.writeFile(path.join(tmpDir, 'index.html'), '<!doctype html><main>Portfolio</main>', 'utf8');
      await fsp.writeFile(path.join(tmpDir, 'assets', 'app.js'), 'console.log(1);', 'utf8');

      const server = await startSpaFallbackServer(tmpDir);
      try {
        const spaRes = await fetch(`${server.url}/systems`);
        assert.equal(spaRes.status, 200);
        assert.match(await spaRes.text(), /<main>Portfolio<\/main>/);

        const assetRes = await fetch(`${server.url}/assets/app.js`);
        assert.equal(assetRes.status, 200);
        assert.equal(await assetRes.text(), 'console.log(1);');

        const missingAssetRes = await fetch(`${server.url}/assets/missing.js`);
        assert.equal(missingAssetRes.status, 404);
      } finally {
        await server.close();
      }
    } finally {
      await fsp.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('exports non-empty default routes and viewports', () => {
    assert.equal(PORTFOLIO_QUALIFY_ROUTES.length, 6);
    assert.equal(PORTFOLIO_QUALIFY_VIEWPORTS.length, 3);
    assert.equal(typeof fs.existsSync, 'function');
  });
});
