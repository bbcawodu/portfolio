import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  parseJpegDimensions,
  parseVisualManifestJson,
  upsertVisualManifestEntry,
  validateVisualManifest,
  type VisualManifest,
} from '../visualManifest.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, '..', '..', 'public');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'previews', 'visual-manifest.json');

describe('visualManifest', () => {
  it('parses real JPEG dimensions and rejects invalid buffers', async () => {
    assert.throws(() => parseJpegDimensions(Buffer.from('not-a-jpeg')), /Invalid JPEG/);

    const ogBuf = await fs.readFile(path.join(PUBLIC_DIR, 'og-preview.jpg'));
    assert.deepEqual(parseJpegDimensions(ogBuf), { width: 1200, height: 630 });

    const previewBuf = await fs.readFile(path.join(PUBLIC_DIR, 'previews', 'clinical-portal.jpg'));
    assert.deepEqual(parseJpegDimensions(previewBuf), { width: 1280, height: 720 });
  });

  it('upserts manifest entries deterministically by asset path', () => {
    const initialEntry = {
      asset: 'og-preview.jpg',
      surface: 'OG Card',
      route: '/',
      liveOrigin: 'https://bradleyawodu.com/',
      viewport: '1200x630',
      dimensions: '1200x630',
      owner: 'portfolio',
      capturedAt: '2026-12-18T11:27:34Z',
      sourceCommit: 'abc',
      status: 'captured-local-preview' as const,
      sizeBytes: 100,
    };
    const base: VisualManifest = {
      schemaVersion: '1.0',
      generatedBy: 'scripts/refresh-visual-assets.ts',
      entries: [initialEntry],
    };

    const updated = upsertVisualManifestEntry(base, {
      ...initialEntry,
      sizeBytes: 200,
      sourceCommit: 'def',
    });
    assert.equal(updated.entries.length, 1);
    assert.equal(updated.entries[0]?.sizeBytes, 200);
    assert.equal(updated.entries[0]?.sourceCommit, 'def');
  });

  it('validates public/previews/visual-manifest.json against all live JPEG assets on disk', async () => {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
    const manifest = parseVisualManifestJson(raw);
    const errors = await validateVisualManifest(manifest, PUBLIC_DIR);
    assert.deepEqual(errors, []);
    assert.equal(manifest.entries.length, 7);
  });
});
