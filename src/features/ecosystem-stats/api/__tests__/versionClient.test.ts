import assert from 'node:assert/strict';
import http from 'node:http';
import { describe, it } from 'node:test';

import { fetchVersionManifest } from '#dist/features/ecosystem-stats/api/versionClient.js';

describe('versionClient', () => {
  it('fetches and parses version.json manifests cleanly with fail-soft fallbacks', async () => {
    const server = http.createServer((req, res) => {
      if (req.url === '/ok') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ commitSha: 'abc12345', releaseId: 'sha-abc12345' }));
        return;
      }
      if (req.url === '/primitive') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify('not-an-object'));
        return;
      }
      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Expected TCP port');

    try {
      const ok = await fetchVersionManifest(`http://127.0.0.1:${address.port}/ok`);
      assert.deepEqual(ok, { commitSha: 'abc12345', releaseId: 'sha-abc12345' });
      assert.equal(await fetchVersionManifest(`http://127.0.0.1:${address.port}/primitive`), null);
      assert.equal(await fetchVersionManifest(`http://127.0.0.1:${address.port}/missing`), null);
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });
});
