import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  fetchLatestNpmVersion,
  fetchTextWithTimeout,
  fetchUnknownJsonWithTimeout,
  isPlainRecord,
  readUnknownJsonFile,
} from '../upstreamHttp.ts';

describe('upstreamHttp', () => {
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
});
