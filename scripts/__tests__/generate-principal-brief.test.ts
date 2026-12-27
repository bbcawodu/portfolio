import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { findChrome } from '../generate-principal-brief.ts';

describe('generate-principal-brief', () => {
  it('resolves the first accessible Chrome candidate path', async () => {
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'port-brief-chrome-'));
    const mockChrome = path.join(tmpDir, 'chrome');
    await fs.writeFile(mockChrome, '', 'utf8');

    try {
      const resolved = await findChrome([path.join(tmpDir, 'missing'), mockChrome]);
      assert.equal(resolved, mockChrome);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }
  });

  it('throws a diagnostic error when no candidate binary exists', async () => {
    await assert.rejects(
      () => findChrome(['/nonexistent/chrome-a', '/nonexistent/chrome-b']),
      /Headless Chrome\/Chromium binary not found/,
    );
  });
});
