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

interface ViewportProbeMetrics {
  vw: number;
  sw: number;
  errors: string[];
  brokenImages: string[];
  minHitHeight: number;
}

interface InteractionProbeMetrics {
  skipHref: string | null;
  hasMainTarget: boolean;
  navFocusMoved: boolean;
  filterAfterArrowRight: string | null;
  filterVisibleCount: number;
  wtAfterEnd: string | null;
  wtActivePanel: string | null;
  drawerOpenedFocusInside: boolean;
  drawerClosedOnEscape: boolean;
  drawerRestoredFocus: boolean;
  errors: string[];
}

function buildProbeHarnessHtml(route: string, width: number, height: number, mode: 'layout' | 'interact'): string {
  const interactScript = `
    const d = f.contentDocument;
    const w = f.contentWindow;
    const skip = d.querySelector('.skip-link');
    const main = d.querySelector('#main');

    const navLinks = Array.from(d.querySelectorAll('.header-nav a'));
    let navFocusMoved = false;
    if (navLinks.length >= 2) {
      navLinks[0].focus();
      navLinks[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      navFocusMoved = d.activeElement === navLinks[1];
    }

    const filterBtns = Array.from(d.querySelectorAll('button[data-filter]'));
    let filterAfterArrowRight = null;
    let filterVisibleCount = 0;
    if (filterBtns.length >= 2) {
      filterBtns[0].focus();
      filterBtns[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const selected = d.querySelector('button[data-filter][aria-selected="true"]');
      filterAfterArrowRight = selected ? selected.getAttribute('data-filter') : null;
      filterVisibleCount = Array.from(d.querySelectorAll('.sys-card')).filter((c) => !c.hidden).length;
    }

    const wtBtns = Array.from(d.querySelectorAll('button[data-walkthrough-step]'));
    let wtAfterEnd = null;
    let wtActivePanel = null;
    if (wtBtns.length >= 2) {
      wtBtns[0].focus();
      wtBtns[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      const selected = d.querySelector('button[data-walkthrough-step][aria-selected="true"]');
      wtAfterEnd = selected ? selected.getAttribute('data-walkthrough-step') : null;
      const visiblePanel = Array.from(d.querySelectorAll('[data-walkthrough-panel]')).find((p) => !p.hidden);
      wtActivePanel = visiblePanel ? visiblePanel.getAttribute('data-walkthrough-panel') : null;
    }

    const menuBtn = d.querySelector('#mobile-menu-btn');
    const drawer = d.querySelector('#mobile-drawer');
    let drawerOpenedFocusInside = false;
    let drawerClosedOnEscape = false;
    let drawerRestoredFocus = false;
    if (menuBtn && drawer) {
      menuBtn.focus();
      menuBtn.click();
      drawerOpenedFocusInside = drawer.classList.contains('open') && drawer.contains(d.activeElement);
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      drawerClosedOnEscape = !drawer.classList.contains('open') && menuBtn.getAttribute('aria-expanded') === 'false';
      drawerRestoredFocus = d.activeElement === menuBtn;
    }

    out = {
      skipHref: skip ? skip.getAttribute('href') : null,
      hasMainTarget: Boolean(main),
      navFocusMoved,
      filterAfterArrowRight,
      filterVisibleCount,
      wtAfterEnd,
      wtActivePanel,
      drawerOpenedFocusInside,
      drawerClosedOnEscape,
      drawerRestoredFocus,
      errors,
    };
  `;

  const layoutScript = `
    const d = f.contentDocument;
    const w = f.contentWindow;
    const imgs = Array.from(d.querySelectorAll('img'));
    const brokenImages = imgs
      .filter((img) => img.loading !== 'lazy' && (!img.complete || img.naturalWidth === 0))
      .map((img) => img.getAttribute('src') || 'unknown');
    const targets = Array.from(d.querySelectorAll('.icon-btn, .header-nav a, .btn, .filter-btn'))
      .map((el) => el.getBoundingClientRect().height)
      .filter((h) => h > 0);
    out = {
      vw: w.innerWidth,
      sw: d.documentElement.scrollWidth,
      errors,
      brokenImages,
      minHitHeight: targets.length > 0 ? Math.min(...targets) : 40,
    };
  `;

  return `<!doctype html><html><body style="margin:0"><iframe id="f" src="${route}" style="width:${width}px;height:${height}px;border:0"></iframe><script>
    const f = document.getElementById('f');
    const errors = [];
    f.addEventListener('load', () => {
      const w = f.contentWindow;
      const origErr = w.console.error.bind(w.console);
      w.console.error = (...args) => { errors.push(args.map(String).join(' ')); origErr(...args); };
      w.addEventListener('error', (e) => errors.push(String(e.message || e.error || 'error')));
      w.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason || 'rejection')));
      setTimeout(() => {
        let out;
        ${mode === 'interact' ? interactScript : layoutScript}
        const pre = document.createElement('pre');
        pre.id = 'PROBE_METRICS';
        pre.textContent = JSON.stringify(out);
        document.body.appendChild(pre);
      }, 450);
    });
  </script></body></html>`;
}

describe('Portfolio Live Headless Browser Multi-Page & Subpath E2E (RFC-001 §10.6)', () => {
  it('[SPEC-PERF-001] should hydrate Overview, deep-link /impact & /systems, and subpath /previews/pr-42/packages with 0 asset 404s', async (t) => {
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
      const isAsset =
        rel.startsWith('assets/') ||
        rel.startsWith('previews/') ||
        rel.endsWith('.js') ||
        rel.endsWith('.json') ||
        rel.endsWith('.css') ||
        rel.endsWith('.jpg');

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
          [
            '--headless=new',
            '--disable-gpu',
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--virtual-time-budget=3000',
            '--dump-dom',
            `http://127.0.0.1:${port}${urlPath}`,
          ],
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

  it('[SPEC-VIS-001] [SPEC-PERF-001] should render with zero horizontal overflow, >=40px hit targets, 0 broken images, and 0 console errors on 390x844 mobile and 1280x720 desktop', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping viewport layout check.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      if (url.pathname === '/__probe') {
        const route = url.searchParams.get('route') || '/';
        const w = Number(url.searchParams.get('w') || '390');
        const h = Number(url.searchParams.get('h') || '844');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(buildProbeHarnessHtml(route, w, h, 'layout'));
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
        /* SPA fallback */
      }

      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const { port } = server.address() as AddressInfo;

    const viewports: ReadonlyArray<{ label: string; w: number; h: number; routes: string[] }> = [
      { label: 'mobile 390x844', w: 390, h: 844, routes: ['/', '/impact', '/systems', '/tooling', '/packages', '/skills'] },
      { label: 'desktop 1280x720', w: 1280, h: 720, routes: ['/', '/impact', '/systems', '/tooling', '/packages', '/skills'] },
    ];

    try {
      for (const vp of viewports) {
        for (const route of vp.routes) {
          const { stdout } = await execFileAsync(
            chrome,
            [
              '--headless=new',
              '--disable-gpu',
              '--no-sandbox',
              '--disable-dev-shm-usage',
              `--window-size=${Math.max(vp.w + 40, 600)},${Math.max(vp.h + 60, 900)}`,
              '--virtual-time-budget=2500',
              '--dump-dom',
              `http://127.0.0.1:${port}/__probe?route=${encodeURIComponent(route)}&w=${vp.w}&h=${vp.h}`,
            ],
            { encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
          );
          const match = /id="PROBE_METRICS">([^<]+)<\/pre>/.exec(stdout);
          assert.ok(match?.[1], `Expected layout metrics for ${vp.label} ${route}`);
          const metrics = JSON.parse(match[1]) as ViewportProbeMetrics;
          assert.ok(
            metrics.sw <= metrics.vw,
            `Expected 0 horizontal overflow on ${vp.label} for ${route}, got scrollWidth=${metrics.sw} > innerWidth=${metrics.vw}`,
          );
          assert.deepEqual(metrics.errors, [], `Expected 0 runtime errors on ${vp.label} ${route}`);
          assert.deepEqual(metrics.brokenImages, [], `Expected 0 broken eager images on ${vp.label} ${route}`);
          assert.ok(
            metrics.minHitHeight >= 40,
            `Expected >=40px interactive hit targets on ${vp.label} ${route}, got ${metrics.minHitHeight}px`,
          );
        }
      }
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-INT-001] [SPEC-INT-002] [SPEC-INT-003] should support skip-link, roving Arrow/Home/End tabs & nav, and mobile drawer Escape focus restoration', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping interactive keyboard probe.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      if (url.pathname === '/__interact') {
        const w = Number(url.searchParams.get('w') || '1280');
        const h = Number(url.searchParams.get('h') || '720');
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(buildProbeHarnessHtml('/systems', w, h, 'interact'));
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
        /* SPA fallback */
      }

      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const { port } = server.address() as AddressInfo;

    try {
      const desktopOut = await execFileAsync(
        chrome,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--disable-dev-shm-usage',
          '--window-size=1320,820',
          '--virtual-time-budget=2500',
          '--dump-dom',
          `http://127.0.0.1:${port}/__interact?w=1280&h=720`,
        ],
        { encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
      );
      const dMatch = /id="PROBE_METRICS">([^<]+)<\/pre>/.exec(desktopOut.stdout);
      assert.ok(dMatch?.[1], 'Expected desktop interaction metrics');
      const dMetrics = JSON.parse(dMatch[1]) as InteractionProbeMetrics;

      assert.equal(dMetrics.skipHref, '#main');
      assert.equal(dMetrics.hasMainTarget, true);
      assert.equal(dMetrics.navFocusMoved, true, 'Primary nav must support roving ArrowRight focus');
      assert.equal(dMetrics.filterAfterArrowRight, 'streaming', 'Domain filter tablist must advance to streaming on ArrowRight');
      assert.equal(dMetrics.filterVisibleCount, 2, 'Streaming filter must display 2 matching system cards');
      assert.equal(dMetrics.wtAfterEnd, 'composer', 'Walkthrough tablist must jump to final step on End key');
      assert.equal(dMetrics.wtActivePanel, 'composer', 'Walkthrough panel must switch to composer step');
      assert.deepEqual(dMetrics.errors, [], 'Desktop keyboard interaction must emit 0 console/runtime errors');

      const mobileOut = await execFileAsync(
        chrome,
        [
          '--headless=new',
          '--disable-gpu',
          '--no-sandbox',
          '--disable-dev-shm-usage',
          '--window-size=600,900',
          '--virtual-time-budget=2500',
          '--dump-dom',
          `http://127.0.0.1:${port}/__interact?w=390&h=844`,
        ],
        { encoding: 'utf8', timeout: 20_000, maxBuffer: 4 * 1024 * 1024 },
      );
      const mMatch = /id="PROBE_METRICS">([^<]+)<\/pre>/.exec(mobileOut.stdout);
      assert.ok(mMatch?.[1], 'Expected mobile drawer interaction metrics');
      const mMetrics = JSON.parse(mMatch[1]) as InteractionProbeMetrics;

      assert.equal(mMetrics.drawerOpenedFocusInside, true, 'Opening mobile drawer must move focus inside the dialog');
      assert.equal(mMetrics.drawerClosedOnEscape, true, 'Pressing Escape must close the mobile drawer');
      assert.equal(mMetrics.drawerRestoredFocus, true, 'Closing mobile drawer with Escape must restore focus to #mobile-menu-btn');
      assert.deepEqual(mMetrics.errors, [], 'Mobile drawer interaction must emit 0 console/runtime errors');
    } finally {
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });
});
