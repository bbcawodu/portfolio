import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  discoverWorkspacePackages,
  pullOpenClientCustomElementCount,
  pullUpstreamRfcMetrics,
} from '../upstreamEcosystemSources.ts';
import {
  fetchLatestNpmVersion,
  fetchTextWithTimeout,
  fetchUnknownJsonWithTimeout,
  isPlainRecord,
  readUnknownJsonFile,
} from '../upstreamHttp.ts';

describe('portfolio upstream HTTP & ecosystem source discovery scripts', () => {
  it('validates plain JSON records, reads/parses files, and handles loopback HTTP success & 500s', async () => {
    assert.equal(isPlainRecord({ a: 1 }), true);
    assert.equal(isPlainRecord([]), false);
    assert.equal(isPlainRecord(null), false);

    const server = http.createServer((req, res) => {
      if (req.url === '/ok.json') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ version: '1.2.3' }));
        return;
      }
      if (req.url === '/ok.txt') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('hello world');
        return;
      }
      res.writeHead(500);
      res.end('err');
    });
    await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
    const addr = server.address();
    assert.ok(addr && typeof addr !== 'string');
    const base = `http://127.0.0.1:${addr.port}`;

    try {
      assert.deepEqual(await fetchUnknownJsonWithTimeout(`${base}/ok.json`), { version: '1.2.3' });
      assert.equal(await fetchUnknownJsonWithTimeout(`${base}/missing`), null);
      assert.equal(await fetchTextWithTimeout(`${base}/ok.txt`), 'hello world');
      assert.equal(await fetchTextWithTimeout(`${base}/missing`), null);
    } finally {
      server.close();
    }

    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'port-uphttp-'));
    try {
      const f = path.join(tmp, 'sample.json');
      await fs.writeFile(f, '{"x":1}', 'utf8');
      assert.deepEqual(await readUnknownJsonFile(f), { x: 1 });
      assert.equal(await readUnknownJsonFile(path.join(tmp, 'missing.json')), null);
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
    assert.equal(typeof fetchLatestNpmVersion, 'function');
  });

  it('pulls upstream RFC metrics, custom element counts, and workspace packages from local directories', async () => {
    const tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'port-upsrc-'));
    try {
      const rfcDir = path.join(tmp, 'rfc');
      await fs.mkdir(path.join(rfcDir, 'rules'), { recursive: true });
      await fs.mkdir(path.join(rfcDir, 'docs', 'post-mortems'), { recursive: true });
      await fs.writeFile(
        path.join(rfcDir, 'rules', 'rfc-manifest.json'),
        JSON.stringify({ version: 'v2.48', rules: [{ rfc: 'RFC-001' }, { rfc: 'RFC-004' }] }),
        'utf8',
      );
      await fs.writeFile(path.join(rfcDir, 'docs', 'post-mortems', 'PM-001.md'), '# PM', 'utf8');
      const metrics = await pullUpstreamRfcMetrics(rfcDir);
      assert.equal(metrics?.activeRfcCount, 2);
      assert.equal(metrics?.executableRuleCount, 2);
      assert.equal(metrics?.latestManifestVersion, 'v2.48');

      const owcDir = path.join(tmp, 'owc');
      await fs.mkdir(path.join(owcDir, 'packages', 'all', 'src'), { recursive: true });
      await fs.mkdir(path.join(owcDir, 'packages', 'core'), { recursive: true });
      await fs.writeFile(
        path.join(owcDir, 'packages', 'all', 'src', 'registry.ts'),
        "export const TAGS = { 'sbc-video-player': 1, 'sbc-side-nav': 2 };\n",
        'utf8',
      );
      await fs.writeFile(
        path.join(owcDir, 'package.json'),
        JSON.stringify({ name: 'shared-browser-client-components', version: '1.0.0', description: 'UI' }),
        'utf8',
      );
      await fs.writeFile(
        path.join(owcDir, 'packages', 'core', 'package.json'),
        JSON.stringify({ name: '@openwebclient/core', version: '0.1.0', description: 'Core' }),
        'utf8',
      );

      assert.equal(await pullOpenClientCustomElementCount(owcDir), 2);
      const pkgs = await discoverWorkspacePackages(owcDir, true);
      assert.equal(pkgs.length, 2);
      assert.deepEqual(await discoverWorkspacePackages('', false), []);
    } finally {
      await fs.rm(tmp, { recursive: true, force: true });
    }
  });
});
