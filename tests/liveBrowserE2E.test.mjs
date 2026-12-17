import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
};

function findChromeBinary() {
  const candidates = [
    process.env['CHROME_BIN'],
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);

  return candidates.find((p) => fs.existsSync(p)) ?? null;
}

describe('Portfolio Live Headless Browser Hydration & Asset E2E (RFC-001 SHOULD Gate)', () => {
  it('should hydrate portfolio DOM cleanly with 0 unexpected asset 404s', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping live browser hydration check.');
      return;
    }

    const unexpected404s = [];
    const server = http.createServer(async (req, res) => {
      const pathname = (req.url || '/').split('?')[0];
      const rel = pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel || 'index.html');
      const isAsset = rel.startsWith('assets/') || rel.endsWith('.js') || rel.endsWith('.json') || rel.endsWith('.css');

      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          const ext = path.extname(candidate);
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          res.end(await fsp.readFile(candidate));
          return;
        }
      } catch {
        if (isAsset) {
          unexpected404s.push(pathname);
          res.writeHead(404);
          res.end('Not Found');
          return;
        }
      }

      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();

    try {
      const { stdout } = await execFileAsync(
        chrome,
        ['--headless=new', '--disable-gpu', '--no-sandbox', '--virtual-time-budget=3000', '--dump-dom', `http://127.0.0.1:${port}/`],
        { encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
      );

      assert.ok(stdout.includes('Bradley Awodu'), 'Portfolio DOM must hydrate header content');
      assert.ok(stdout.includes('Sky-High Admin'), 'Portfolio DOM must reflect upgraded ABAC Simulator description');
      assert.deepEqual(unexpected404s, [], `Expected 0 asset 404s, got: ${unexpected404s.join(', ')}`);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
