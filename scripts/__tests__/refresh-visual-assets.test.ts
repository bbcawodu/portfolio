import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { extractScreenshotData, startDistServer } from '../refresh-visual-assets.ts';

describe('refresh-visual-assets', () => {
  it('extracts base64 screenshot payloads and rejects empty CDP responses', () => {
    assert.equal(extractScreenshotData({ data: 'YWJj' }), 'YWJj');
    assert.throws(() => extractScreenshotData({}), /empty payload/);
    assert.throws(() => extractScreenshotData({ data: '' }), /empty payload/);
    assert.throws(() => extractScreenshotData(null), /empty payload/);
  });

  it('serves static dist files and falls back to index.html for SPA routes', async () => {
    const tmpDist = await fs.mkdtemp(path.join(os.tmpdir(), 'port-dist-srv-'));
    await fs.writeFile(path.join(tmpDist, 'index.html'), '<html><body>SPA</body></html>', 'utf8');
    await fs.writeFile(path.join(tmpDist, 'version.json'), '{"appName":"portfolio"}', 'utf8');

    const { server, baseUrl } = await startDistServer(tmpDist);
    try {
      const jsonRes = await fetch(`${baseUrl}/version.json`);
      assert.equal(jsonRes.status, 200);
      assert.match(jsonRes.headers.get('content-type') ?? '', /application\/json/);
      assert.equal(await jsonRes.text(), '{"appName":"portfolio"}');

      const fallbackRes = await fetch(`${baseUrl}/systems`);
      assert.equal(fallbackRes.status, 200);
      assert.match(fallbackRes.headers.get('content-type') ?? '', /text\/html/);
      assert.equal(await fallbackRes.text(), '<html><body>SPA</body></html>');
    } finally {
      server.close();
      await fs.rm(tmpDist, { recursive: true, force: true });
    }
  });
});
