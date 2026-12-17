import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

function findChromeBinary(): string | null {
  const candidates = [
    process.env['CHROME_BIN'],
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter((candidate): candidate is string => Boolean(candidate));

  return candidates.find((p) => fs.existsSync(p)) ?? null;
}

describe('Portfolio Live Headless Browser Multi-Page & Subpath E2E (RFC-001 §10.6)', () => {
  it('should hydrate Overview, deep-link /impact & /systems, and subpath /previews/pr-42/packages with 0 asset 404s', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping live browser hydration check.');
      return;
    }

    const unexpected404s: string[] = [];
    const server = http.createServer(async (req, res) => {
      const pathname = (req.url || '/').split('?')[0] ?? '/';
      const isSubpath = pathname.startsWith('/previews/pr-42');
      const mountBase = isSubpath ? '/previews/pr-42' : '/';
      const rel = (isSubpath ? pathname.slice('/previews/pr-42'.length) : pathname).replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel || 'index.html');
      const isAsset = rel.startsWith('assets/') || rel.startsWith('previews/') || rel.endsWith('.js') || rel.endsWith('.json') || rel.endsWith('.css') || rel.endsWith('.jpg');

      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          const ext = path.extname(candidate);
          let body = await fsp.readFile(candidate);
          if (ext === '.html') {
            body = Buffer.from(
              body.toString('utf8').replace('<head>', `<head>\n<meta name="app-base-path" content="${mountBase}" />`),
              'utf8',
            );
          }
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          res.end(body);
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

      const indexHtml = (await fsp.readFile(path.join(DIST_DIR, 'index.html'), 'utf8')).replace(
        '<head>',
        `<head>\n<meta name="app-base-path" content="${mountBase}" />`,
      );
      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(indexHtml);
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const { port } = server.address() as AddressInfo;

    try {
      const dump = async (urlPath: string): Promise<string> => {
        const { stdout } = await execFileAsync(
          chrome,
          ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--virtual-time-budget=3000', '--dump-dom', `http://127.0.0.1:${port}${urlPath}`],
          { encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
        );
        return stdout;
      };

      const homeDom = await dump('/');
      assert.ok(homeDom.includes('30-Second Guided Walk-In'), 'Overview must render 30-second walk-in paths');
      assert.ok(homeDom.includes('Page 1 of 6'), 'Overview must render Where-to-Go-Next footer');

      const impactDom = await dump('/impact');
      assert.ok(impactDom.includes('Funimation &amp; Crunchyroll Contributions'), 'Direct /impact route must hydrate Impact page');
      assert.ok(impactDom.includes('Page 2 of 6'), 'Impact page must render linear progress footer');

      const systemsDom = await dump('/systems');
      assert.ok(systemsDom.includes('Sky-High Admin'), 'Direct /systems route must hydrate Systems page');
      assert.ok(systemsDom.includes('previews/clinical-portal.jpg'), 'Systems page must render embedded 16:9 preview images');
      assert.ok(systemsDom.includes('btn-verify-aws-jwks'), 'Systems page must expose Live AWS KMS JWKS verifier');

      const subpathPackagesDom = await dump('/previews/pr-42/packages');
      assert.ok(subpathPackagesDom.includes('Published npm Packages'), 'Subpath /previews/pr-42/packages must hydrate Packages page');
      assert.ok(subpathPackagesDom.includes('@build-once-spa/governance'), 'Packages page must include @build-once-spa/governance');
      assert.ok(subpathPackagesDom.includes('Page 5 of 6'));

      const toolingDom = await dump('/tooling');
      assert.ok(toolingDom.includes('Delivered By (GitHub &amp; npm)'), 'Tooling page must map each ROI row to concrete packages');
      assert.ok(toolingDom.includes('github.com/build-once-spa/Build-Once-SPA-Platform/tree/main/packages/'), 'Tooling page must include direct GitHub package links');

      assert.deepEqual(unexpected404s, [], `Expected 0 asset 404s across all routes and subpaths, got: ${unexpected404s.join(', ')}`);
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('should render with zero horizontal overflow on 390px mobile viewports across Overview, Systems, and Tooling', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping 390px mobile overflow check.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      if (url.pathname === '/__mobile_probe') {
        const target = url.searchParams.get('route') || '/';
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!doctype html><html><body style="margin:0"><iframe id="f" src="${target}" style="width:390px;height:844px;border:0"></iframe><script>
          const f = document.getElementById('f');
          f.addEventListener('load', () => setTimeout(() => {
            const out = { vw: f.contentWindow.innerWidth, sw: f.contentDocument.documentElement.scrollWidth };
            const pre = document.createElement('pre');
            pre.id = 'MOBILE_METRICS';
            pre.textContent = JSON.stringify(out);
            document.body.appendChild(pre);
          }, 400));
        </script></body></html>`);
        return;
      }

      const rel = url.pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel || 'index.html');
      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          const ext = path.extname(candidate);
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          res.end(await fsp.readFile(candidate));
          return;
        }
      } catch {
        // SPA fallback to index.html
      }

      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const { port } = server.address() as AddressInfo;

    try {
      for (const route of ['/', '/systems', '/tooling', '/packages']) {
        const { stdout } = await execFileAsync(
          chrome,
          ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--window-size=600,900', '--virtual-time-budget=2500', '--dump-dom', `http://127.0.0.1:${port}/__mobile_probe?route=${encodeURIComponent(route)}`],
          { encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
        );
        const match = /id="MOBILE_METRICS">([^<]+)<\/pre>/.exec(stdout);
        assert.ok(match?.[1], `Expected mobile layout metrics for ${route}`);
        const metrics = JSON.parse(match[1]) as { vw: number; sw: number };
        assert.ok(metrics.sw <= metrics.vw, `Expected 0 horizontal overflow on 390px viewport for ${route}, got scrollWidth=${metrics.sw} > innerWidth=${metrics.vw}`);
      }
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });
});
