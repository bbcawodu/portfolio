#!/usr/bin/env node
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { launchCdpSession } from '../__tests__/cdpProbeHelper.ts';
import { DEFAULT_ROUTE_PATH, LEADING_SLASHES_RE } from '#src/shared/config/index.js';
import { resolveChromeExecutablePath } from './config/defaults.ts';
import {
  parseJpegDimensions,
  parseVisualManifestJson,
  upsertVisualManifestEntry,
  validateVisualManifest,
} from './visualManifest.ts';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(REPO_ROOT, 'dist');
const PUBLIC_DIR = path.join(REPO_ROOT, 'public');
const MANIFEST_PATH = path.join(PUBLIC_DIR, 'previews', 'visual-manifest.json');

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
};

function findChromeBinary(): string {
  return resolveChromeExecutablePath('CHROME_BIN');
}

/** Starts a local loopback static server rooted at `distDir` for visual capture. */
export function startDistServer(distDir: string = DIST_DIR): Promise<{ server: http.Server; baseUrl: string }> {
  const resolvedDist = path.resolve(distDir);
  const server = http.createServer(async (req, res) => {
    const reqPath = new URL(req.url ?? DEFAULT_ROUTE_PATH, 'http://127.0.0.1').pathname.replace(LEADING_SLASHES_RE, '');
    const candidate = path.resolve(resolvedDist, reqPath || 'index.html');
    const safePath = candidate.startsWith(resolvedDist) ? candidate : path.join(resolvedDist, 'index.html');

    const target = fs.existsSync(safePath) && fs.statSync(safePath).isFile()
      ? safePath
      : path.join(resolvedDist, 'index.html');

    const ext = path.extname(target);
    res.writeHead(200, { 'content-type': MIME_TYPES[ext] ?? 'application/octet-stream' });
    res.end(await fsp.readFile(target));
  });

  return new Promise((resolve, reject) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Expected TCP address info from dist server'));
        return;
      }
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

/** Validates and extracts base64 screenshot data from a CDP `Page.captureScreenshot` response. */
export function extractScreenshotData(raw: unknown): string {
  if (raw && typeof raw === 'object' && 'data' in raw && typeof raw.data === 'string' && raw.data.length > 0) {
    return raw.data;
  }
  throw new Error('CDP Page.captureScreenshot returned empty payload');
}

async function captureOgPreview(baseUrl: string): Promise<{ sizeBytes: number; dimensions: string }> {
  const cdp = await launchCdpSession(findChromeBinary());
  try {
    await cdp.setViewport(1200, 630, false);
    await cdp.navigate(`${baseUrl}/`);
    await cdp.evalJson("document.documentElement.setAttribute('data-theme', 'dark')");

    const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    const buf = Buffer.from(extractScreenshotData(shot), 'base64');
    const dims = parseJpegDimensions(buf);

    await fsp.writeFile(path.join(PUBLIC_DIR, 'og-preview.jpg'), buf);
    return { sizeBytes: buf.length, dimensions: `${dims.width}x${dims.height}` };
  } finally {
    await cdp.close();
  }
}

async function main(): Promise<void> {
  const rawManifest = await fsp.readFile(MANIFEST_PATH, 'utf8');
  let manifest = parseVisualManifestJson(rawManifest);

  const { stdout: headOut } = await execFileAsync('git', ['rev-parse', 'HEAD'], { cwd: REPO_ROOT });
  const sourceCommit = headOut.trim();
  const { server, baseUrl } = await startDistServer();

  try {
    const og = await captureOgPreview(baseUrl);
    manifest = upsertVisualManifestEntry(manifest, {
      asset: 'og-preview.jpg',
      surface: 'OpenGraph & Twitter Social Card',
      route: '/',
      liveOrigin: 'https://bradleyawodu.com/',
      viewport: '1200x630',
      dimensions: og.dimensions,
      owner: 'portfolio',
      capturedAt: new Date().toISOString(),
      sourceCommit,
      status: 'captured-local-preview',
      sizeBytes: og.sizeBytes,
    });
  } finally {
    server.close();
  }

  await fsp.writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  const errors = await validateVisualManifest(manifest, PUBLIC_DIR);
  if (errors.length > 0) {
    throw new Error(`Visual manifest validation failed:\n${errors.join('\n')}`);
  }

  console.log(`Refreshed og-preview.jpg (${manifest.entries[0]?.dimensions}) & validated ${manifest.entries.length} visual assets.`);
}

const isDirectRun = Boolean(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));
if (isDirectRun) {
  main().catch((err: unknown) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
