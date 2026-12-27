import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { PORTFOLIO_UPSTREAM_DEFAULTS } from '#src/shared/config/index.js';
import {
  readDispatchDeployEnv,
  readEcosystemSyncEnv,
  readGithubToken,
  readRfcManifestUrl,
  resolveChromeExecutablePath,
} from '../defaults.ts';

describe('scripts/config/defaults', () => {
  it('reads ecosystem sync, dispatch deploy, and GitHub token env overrides cleanly', () => {
    const prevEnv = { ...process.env };
    try {
      process.env['GITHUB_TOKEN'] = '  tok-123  ';
      process.env['RFC_MANIFEST_URL'] = 'https://example.test/rfc.json';
      process.env['ECOSYSTEM_PLATFORM_DIR'] = ' /tmp/plat ';
      process.env['ECOSYSTEM_OPENCLIENT_DIR'] = ' /tmp/owc ';
      process.env['ECOSYSTEM_RFC_DIR'] = ' /tmp/rfc ';
      process.env['GITHUB_SHA'] = 'abc1234';
      process.env['GOV_APP_ID'] = '999';
      process.env['GOV_APP_PRIVATE_KEY'] = 'pem';
      process.env['SYNC_TOKEN'] = 'sync';
      process.env['GITHUB_OUTPUT'] = '/tmp/out';

      assert.equal(readGithubToken(), 'tok-123');
      assert.equal(readRfcManifestUrl(), 'https://example.test/rfc.json');
      assert.deepEqual(readEcosystemSyncEnv(), {
        platformDir: '/tmp/plat',
        openclientDir: '/tmp/owc',
        rfcDir: '/tmp/rfc',
        rfcManifestUrl: 'https://example.test/rfc.json',
      });
      assert.deepEqual(readDispatchDeployEnv(), {
        sha: 'abc1234',
        appId: '999',
        privateKeyPem: 'pem',
        fallbackToken: 'sync',
        outputPath: '/tmp/out',
      });

      delete process.env['GITHUB_TOKEN'];
      delete process.env['RFC_MANIFEST_URL'];
      delete process.env['GITHUB_SHA'];
      delete process.env['GOV_APP_ID'];
      delete process.env['GOV_APP_PRIVATE_KEY'];
      delete process.env['SYNC_TOKEN'];
      delete process.env['GITHUB_OUTPUT'];

      assert.equal(readGithubToken(), '');
      assert.equal(readRfcManifestUrl(), PORTFOLIO_UPSTREAM_DEFAULTS.rfcManifestUrl);
      assert.deepEqual(readDispatchDeployEnv(), { sha: 'manual' });
    } finally {
      for (const key of Object.keys(process.env)) {
        if (!(key in prevEnv)) delete process.env[key];
      }
      Object.assign(process.env, prevEnv);
    }
  });

  it('resolves Chrome binary from explicit env var when present on disk', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'port-chrome-'));
    const fakeChrome = path.join(tmpDir, 'chrome');
    fs.writeFileSync(fakeChrome, '', 'utf8');
    const prev = process.env['CHROME_BIN'];

    try {
      process.env['CHROME_BIN'] = fakeChrome;
      assert.equal(resolveChromeExecutablePath('CHROME_BIN'), fakeChrome);
    } finally {
      if (prev === undefined) delete process.env['CHROME_BIN'];
      else process.env['CHROME_BIN'] = prev;
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
