import assert from 'node:assert/strict';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { scaleToContainerWidth } from '../dist-lib/index.js';
import { LIVE_BOX_AUDIT_EXPR } from '../scripts/live-origin/liveOriginBoxAuditExpr.ts';
import {
  BOX_CONTAINMENT_AUDIT_EXPR,
  launchCdpSession,
  type BoxContainmentMetrics,
} from './cdpProbeHelper.ts';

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

    const cdp = await launchCdpSession(chrome);
    try {
      const dump = async (urlPath: string): Promise<string> => {
        await cdp.navigate(`http://127.0.0.1:${port}${urlPath}`);
        return cdp.evalJson<string>('document.documentElement.outerHTML');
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
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-VIS-001] [SPEC-VIS-003] [SPEC-PERF-001] should enforce zero horizontal overflow, >=10px SVG text padding, zero HTML parent escapes, zero stuck opacity-0 cards, and >=40px hit targets across all 6 routes and 5 breakpoints', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping viewport & box-containment check.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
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

    const routes = ['/', '/impact', '/systems', '/tooling', '/packages', '/skills'];
    const breakpoints: ReadonlyArray<{ label: string; w: number; h: number; mode: string; chrome: string }> = [
      { label: 'mobile 390x844', w: 390, h: 844, mode: 'mobile-compact', chrome: 'bottom-bar' },
      { label: 'tablet 768x1024', w: 768, h: 1024, mode: 'tablet-split', chrome: 'top-bar-drawer' },
      { label: 'desktop 1024x768', w: 1024, h: 768, mode: 'desktop-standard', chrome: 'top-bar' },
      { label: 'desktop 1280x720', w: 1280, h: 720, mode: 'desktop-standard', chrome: 'top-bar' },
      { label: 'wide 1440x900', w: 1440, h: 900, mode: 'desktop-wide', chrome: 'top-bar' },
    ];

    const cdp = await launchCdpSession(chrome);
    try {
      for (const route of routes) {
        await cdp.setViewport(1280, 720, false);
        await cdp.navigate(`http://127.0.0.1:${port}${route}`, 320);

        for (const bp of breakpoints) {
          await cdp.setViewport(bp.w, bp.h, bp.w < 640);
          const metrics = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
          const ctx = `${bp.label} ${route}`;

          assert.equal(metrics.layoutMode, bp.mode, `Expected layoutMode=${bp.mode} on ${ctx}, got ${metrics.layoutMode}`);
          assert.equal(metrics.navChrome, bp.chrome, `Expected navChrome=${bp.chrome} on ${ctx}, got ${metrics.navChrome}`);
          assert.ok(metrics.sw <= metrics.vw, `Expected 0 horizontal overflow on ${ctx}, got scrollWidth=${metrics.sw} > innerWidth=${metrics.vw}`);
          assert.deepEqual(metrics.svgLeaks, [], `Expected 0 SVG text padding/overflow leaks on ${ctx}`);
          assert.deepEqual(metrics.htmlEscapes, [], `Expected 0 HTML child parent escapes on ${ctx}`);
          assert.deepEqual(metrics.stuckOpacityEls, [], `Expected 0 stuck opacity:0 cards on ${ctx}`);
          assert.deepEqual(metrics.brokenImages, [], `Expected 0 broken eager images on ${ctx}`);
          assert.ok(metrics.minHitHeight >= 40, `Expected >=40px interactive hit targets on ${ctx}, got ${metrics.minHitHeight}px`);
        }

        assert.deepEqual(cdp.consumeErrors(), [], `Expected 0 runtime console/page errors across all breakpoints on ${route}`);
      }
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-LAY-001] should handle bidirectional resize (1280->390->1280), ?layout override + strictBinding snap-back, and continuous 0..1 dogfooding sweep on /systems', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping bidirectional display-matrix probe.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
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

    const cdp = await launchCdpSession(chrome);
    try {
      await cdp.setViewport(1280, 720, false);
      await cdp.navigate(`http://127.0.0.1:${port}/systems`, 350);

      const initial = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
      assert.equal(initial.layoutMode, 'desktop-standard');
      assert.equal(initial.navChrome, 'top-bar');
      assert.equal(initial.diagramMode, 'horizontal');
      assert.equal(initial.layoutStrict, 'true');
      assert.equal(initial.layoutOverride, 'false');

      await cdp.setViewport(390, 844, true);
      const shrunk = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
      assert.equal(shrunk.layoutMode, 'mobile-compact');
      assert.equal(shrunk.navChrome, 'bottom-bar');
      assert.equal(shrunk.diagramMode, 'stacked');

      await cdp.setViewport(1280, 720, false);
      const restored = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
      assert.equal(restored.layoutMode, 'desktop-standard');
      assert.equal(restored.navChrome, 'top-bar');
      assert.equal(restored.diagramMode, 'horizontal');

      await cdp.navigate(`http://127.0.0.1:${port}/systems?layout=mobile-compact`, 320);
      const overridden = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
      assert.equal(overridden.layoutMode, 'mobile-compact');
      assert.equal(overridden.navChrome, 'bottom-bar');
      assert.equal(overridden.diagramMode, 'stacked');
      assert.equal(overridden.layoutStrict, 'false');
      assert.equal(overridden.layoutOverride, 'true');

      await cdp.evalJson('window.__PORTFOLIO_DISPLAY_MATRIX__.setOverrideMode(null)');
      const snappedBack = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
      assert.equal(snappedBack.layoutMode, 'desktop-standard');
      assert.equal(snappedBack.navChrome, 'top-bar');
      assert.equal(snappedBack.layoutStrict, 'true');
      assert.equal(snappedBack.layoutOverride, 'false');

      await cdp.navigate(`http://127.0.0.1:${port}/systems?layout=auto`, 280);
      const autoReset = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
      assert.equal(autoReset.layoutMode, 'desktop-standard');
      assert.equal(autoReset.layoutStrict, 'true');
      assert.equal(autoReset.layoutOverride, 'false');

      const continuousScalePoints = [0, 0.15, 0.3, 0.5, 0.75, 1.0];
      for (const t of continuousScalePoints) {
        const width = scaleToContainerWidth(t);
        await cdp.setViewport(width, width < 640 ? 844 : 900, width < 640);
        const sweep = await cdp.evalJson<BoxContainmentMetrics>(BOX_CONTAINMENT_AUDIT_EXPR);
        const tag = `continuous scale t=${t} (${width}px) /systems`;
        assert.ok(sweep.sw <= sweep.vw, `Expected 0 horizontal overflow at ${tag}, got sw=${sweep.sw} > vw=${sweep.vw}`);
        assert.deepEqual(sweep.svgLeaks, [], `Expected 0 SVG text leaks at ${tag}`);
        assert.deepEqual(sweep.htmlEscapes, [], `Expected 0 HTML element escapes at ${tag}`);
        assert.deepEqual(sweep.stuckOpacityEls, [], `Expected 0 stuck opacity:0 cards at ${tag}`);
      }

      await cdp.setViewport(1280, 800, false);
      await cdp.navigate(`http://127.0.0.1:${port}/`, 300);
      const dragPrep = await cdp.evalJson<{
        rect: { x: number; y: number; w: number; h: number };
        initialMainW: number;
        tvModeBeforeDrag: string;
      }>(`(() => {
        const insp = document.querySelector('#portfolio-layout-inspector');
        if (insp) insp.open = true;
        const sr = insp?.shadowRoot;
        sr?.querySelector('input[data-control="strict"]')?.click();
        sr?.querySelector('button[data-preset="tv-1080p"]')?.click();
        const tvModeBeforeDrag = document.querySelector('#portfolio-shell')?.getAttribute('data-layout-mode') || '';
        const range = sr?.querySelector('input[data-control="scale"]');
        window.__scrubberRef = range;
        range?.scrollIntoView({ block: 'center' });
        const rect = range.getBoundingClientRect();
        const initialMainW = document.querySelector('main#main')?.getBoundingClientRect().width || 0;
        return {
          rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
          initialMainW,
          tvModeBeforeDrag,
        };
      })()`);
      assert.equal(dragPrep.tvModeBeforeDrag, 'tv-10ft', 'TV preset must enter tv-10ft before drag test');
      assert.ok(dragPrep.rect.w > 100, `Expected visible scrubber width, got ${dragPrep.rect.w}px`);

      const dragScrubber = async (fromPct: number, toPct: number): Promise<void> => {
        const y = dragPrep.rect.y + dragPrep.rect.h / 2;
        const startX = dragPrep.rect.x + dragPrep.rect.w * fromPct;
        const endX = dragPrep.rect.x + dragPrep.rect.w * toPct;
        await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: startX, y, button: 'left', buttons: 1, clickCount: 1 });
        for (let step = 1; step <= 8; step += 1) {
          const x = startX + ((endX - startX) * step) / 8;
          await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'left', buttons: 1 });
        }
        await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: endX, y, button: 'left', buttons: 0, clickCount: 1 });
      };

      await dragScrubber(0.6, 0.1);
      const afterLowDrag = await cdp.evalJson<{
        sameNode: boolean;
        mode: string;
        strict: string;
        override: string;
        mainW: number;
        val: number;
      }>(`(() => {
        const insp = document.querySelector('#portfolio-layout-inspector');
        const sr = insp?.shadowRoot;
        const shell = document.querySelector('#portfolio-shell');
        return {
          sameNode: sr?.querySelector('input[data-control="scale"]') === window.__scrubberRef,
          mode: shell?.getAttribute('data-layout-mode') || '',
          strict: shell?.getAttribute('data-layout-strict') || '',
          override: shell?.getAttribute('data-layout-override') || '',
          mainW: Math.round(document.querySelector('main#main')?.getBoundingClientRect().width || 0),
          val: Number(sr?.querySelector('input[data-control="scale"]')?.value || '1'),
        };
      })()`);
      assert.equal(afterLowDrag.sameNode, true, 'Dragging scrubber must preserve exact DOM input node');
      assert.equal(afterLowDrag.strict, 'false', 'Dragging scrubber must unlock strictBinding');
      assert.equal(afterLowDrag.override, 'true', 'Dragging scrubber must activate layout override');
      assert.equal(afterLowDrag.mode, 'mobile-compact', 'Dragging to 10% after TV preset must transition into mobile-compact');
      assert.ok(afterLowDrag.val < 0.2, `Expected scrubber value < 0.2, got ${afterLowDrag.val}`);
      assert.ok(afterLowDrag.mainW < 640, `Expected main#main to visually narrow below 640px, got ${afterLowDrag.mainW}px`);
      assert.ok(afterLowDrag.mainW < dragPrep.initialMainW - 400, `Expected visible container shrink from ${dragPrep.initialMainW}px, got ${afterLowDrag.mainW}px`);

      await dragScrubber(0.1, 0.85);
      const afterHighDrag = await cdp.evalJson<{ mode: string; mainW: number; val: number }>(`(() => {
        const sr = document.querySelector('#portfolio-layout-inspector')?.shadowRoot;
        const shell = document.querySelector('#portfolio-shell');
        return {
          mode: shell?.getAttribute('data-layout-mode') || '',
          mainW: Math.round(document.querySelector('main#main')?.getBoundingClientRect().width || 0),
          val: Number(sr?.querySelector('input[data-control="scale"]')?.value || '0'),
        };
      })()`);
      assert.equal(afterHighDrag.mode, 'desktop-wide', 'Dragging scrubber to 85% must transition into desktop-wide');
      assert.ok(afterHighDrag.val > 0.75, `Expected scrubber value > 0.75, got ${afterHighDrag.val}`);
      assert.ok(afterHighDrag.mainW >= 1200, `Expected main#main to expand back >= 1200px, got ${afterHighDrag.mainW}px`);

      assert.deepEqual(cdp.consumeErrors(), [], 'Expected 0 console/page errors during bidirectional resize and continuous sweep');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-INT-001] [SPEC-INT-002] [SPEC-INT-003] should support skip-link, <sbc-side-nav> roving focus, <sbc-persona-lens>, <sbc-guided-tour>, Shift+D <sbc-layout-inspector>, and 12 WCAG AA themes', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping interactive keyboard probe.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const reqPath = (req.url || '/').split('?')[0] || '/';
      const rel = reqPath.replace(/^\/+/, '') || 'index.html';
      const candidate = path.join(DIST_DIR, rel);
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
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1440, 900, false);
      await cdp.navigate(`http://127.0.0.1:${port}/systems`, 400);

      const waitForSelectedAttr = async (selector: string, attr: string, expected: string): Promise<void> => {
        for (let elapsed = 0; elapsed < 1000; elapsed += 25) {
          const current = await cdp.evalJson<string | null>(
            `document.querySelector(${JSON.stringify(selector)})?.getAttribute(${JSON.stringify(attr)}) ?? null`,
          );
          if (current === expected) return;
          await new Promise((r) => setTimeout(r, 25));
        }
      };

      await cdp.evalJson(`(() => {
        const filterBtns = Array.from(document.querySelectorAll('button[data-filter]'));
        if (filterBtns.length >= 2) {
          filterBtns[0].focus();
          filterBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        }
        return true;
      })()`);
      await waitForSelectedAttr('button[data-filter][aria-selected="true"]', 'data-filter', 'streaming');

      await cdp.evalJson(`(() => {
        const wtBtns = Array.from(document.querySelectorAll('button[data-walkthrough-step]'));
        if (wtBtns.length >= 2) {
          wtBtns[0].focus();
          wtBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
        }
        return true;
      })()`);
      await waitForSelectedAttr('button[data-walkthrough-step][aria-selected="true"]', 'data-walkthrough-step', 'enclave');

      const metrics = await cdp.evalJson<{
        skipHref: string | null;
        hasMainTarget: boolean;
        sideNavTag: boolean;
        navFocusMoved: boolean;
        filterAfterArrowRight: string | null;
        filterVisibleCount: number;
        wtAfterEnd: string | null;
        personaCollapsedByDefault: boolean;
        personaRoleCount: number;
        glossaryTermCount: number;
        tourDismissedOnClick: boolean;
        inspectorHiddenByDefault: boolean;
        inspectorOpenedByShiftD: boolean;
        inspectorClosedOnEscape: boolean;
        themeOptionCount: number;
      }>(`(() => {
        const d = document;
        const skip = d.querySelector('.skip-link');
        const main = d.querySelector('#main');
        const nav = d.querySelector('#portfolio-nav');
        const navBtns = Array.from(nav?.shadowRoot?.querySelectorAll('button[data-path]') || []);
        let navFocusMoved = false;
        if (navBtns.length >= 2) {
          navBtns[0].focus();
          navBtns[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
          navFocusMoved = nav.shadowRoot.activeElement === navBtns[1];
        }

        const selected = d.querySelector('button[data-filter][aria-selected="true"]');
        const filterAfterArrowRight = selected ? selected.getAttribute('data-filter') : null;
        const filterVisibleCount = Array.from(d.querySelectorAll('.sys-card')).filter((c) => !c.hidden).length;
        const wtAfterEnd = d.querySelector('button[data-walkthrough-step][aria-selected="true"]')?.getAttribute('data-walkthrough-step') || null;

        const persona = d.querySelector('#portfolio-persona-lens');
        const personaCollapsedByDefault = Boolean(persona && !persona.expanded);
        const personaRoleCount = persona?.entries?.length || 0;
        const glossaryTermCount = d.querySelectorAll('main#main sbc-glossary-term').length;

        const tour = d.querySelector('#portfolio-guided-tour');
        tour?.shadowRoot?.querySelector('.dismiss')?.click();
        const tourDismissedOnClick = Boolean(tour && tour.hidden);

        const insp = d.querySelector('#portfolio-layout-inspector');
        const inspectorHiddenByDefault = Boolean(insp && !insp.open);
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'D', shiftKey: true, bubbles: true }));
        const inspectorOpenedByShiftD = Boolean(insp && insp.open);
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        const inspectorClosedOnEscape = Boolean(insp && !insp.open);

        const dt = d.querySelector('#portfolio-devtools');
        if (dt) dt.open = true;
        const themePills = Array.from(dt?.shadowRoot?.querySelectorAll('button[data-theme]') || []);
        dt?.shadowRoot?.querySelector('button[data-theme="solar-anime"]')?.click();

        return {
          skipHref: skip ? skip.getAttribute('href') : null,
          hasMainTarget: Boolean(main),
          sideNavTag: Boolean(nav?.shadowRoot),
          navFocusMoved,
          filterAfterArrowRight,
          filterVisibleCount,
          wtAfterEnd,
          personaCollapsedByDefault,
          personaRoleCount,
          glossaryTermCount,
          tourDismissedOnClick,
          inspectorHiddenByDefault,
          inspectorOpenedByShiftD,
          inspectorClosedOnEscape,
          themeOptionCount: themePills.length,
        };
      })()`);

      await new Promise((r) => setTimeout(r, 200));
      const themeResult = await cdp.evalJson<{ activeThemeAfterSwitch: string | null; toastCountAfterTheme: number }>(`(() => {
        const notifs = document.querySelector('#portfolio-notifs');
        return {
          activeThemeAfterSwitch: document.documentElement.getAttribute('data-theme-preset'),
          toastCountAfterTheme: notifs?.shadowRoot?.querySelectorAll('.toast, [role="status"], .notif').length || (notifs?.notifications?.length ?? 0),
        };
      })()`);

      assert.equal(metrics.skipHref, '#main');
      assert.equal(metrics.hasMainTarget, true);
      assert.equal(metrics.sideNavTag, true, '<sbc-side-nav> must attach Shadow DOM');
      assert.equal(metrics.navFocusMoved, true, '<sbc-side-nav> must support roving ArrowRight focus');
      assert.equal(metrics.filterAfterArrowRight, 'streaming');
      assert.equal(metrics.filterVisibleCount, 2);
      assert.equal(metrics.wtAfterEnd, 'enclave');
      assert.equal(metrics.personaCollapsedByDefault, true);
      assert.equal(metrics.personaRoleCount, 7);
      assert.ok(metrics.glossaryTermCount > 0, `Expected <sbc-glossary-term> tooltips, got ${metrics.glossaryTermCount}`);
      assert.equal(metrics.tourDismissedOnClick, true);
      assert.equal(metrics.inspectorHiddenByDefault, true);
      assert.equal(metrics.inspectorOpenedByShiftD, true, 'Shift+D must open <sbc-layout-inspector>');
      assert.equal(metrics.inspectorClosedOnEscape, true, 'Escape must close <sbc-layout-inspector>');
      assert.equal(metrics.themeOptionCount, 12, 'DevTools overlay must surface all 12 WCAG AA theme presets');
      assert.equal(themeResult.activeThemeAfterSwitch, 'solar-anime');
      assert.ok(themeResult.toastCountAfterTheme >= 1, 'Switching theme must push an accessible toast notification');
      assert.deepEqual(cdp.consumeErrors(), [], 'Expected 0 console/runtime errors during parity interaction probe');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-VIS-004] should render zero Flash of Unstyled Content (FOUC) before JS hydration and keep #portfolio-styles mounted in document.head across SPA navigation', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.skip('Chrome/Chromium binary not available in test environment');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const reqPath = (req.url || '/').split('?')[0] || '/';
      const rel = reqPath.replace(/^\/+/, '') || 'index.html';
      const candidate = path.join(DIST_DIR, rel);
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
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1280, 720, false);
      await cdp.send('Network.enable');
      await cdp.send('Emulation.setEmulatedMedia', {
        features: [{ name: 'prefers-color-scheme', value: 'dark' }],
      });

      // Block application JS bundles to inspect the exact pre-hydration first paint (t = 0ms)
      await cdp.send('Network.setBlockedURLs', { urls: ['*/assets/*.js'] });
      await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/` });
      await new Promise((r) => setTimeout(r, 350));

      const preJsDark = await cdp.evalJson<{
        bg: string;
        font: string;
        hasBootShell: boolean;
        overflowPx: number;
      }>(`(() => {
        const cs = getComputedStyle(document.body);
        return {
          bg: cs.backgroundColor,
          font: cs.fontFamily,
          hasBootShell: Boolean(document.querySelector('[data-boot-shell]')),
          overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
        };
      })()`);

      assert.equal(preJsDark.bg, 'rgb(11, 12, 16)', 'Pre-JS dark canvas must paint #0b0c10 immediately (no white flash)');
      assert.ok(!/times/i.test(preJsDark.font), `Pre-JS font must not fall back to Times New Roman, got: ${preJsDark.font}`);
      assert.equal(preJsDark.hasBootShell, true, 'Pre-JS delayed boot shell [data-boot-shell] must be mounted');
      assert.equal(preJsDark.overflowPx, 0, 'Pre-JS boot shell must have 0px horizontal overflow');

      // Verify pre-JS light theme respects saved preference with zero dark->light flash
      await cdp.evalJson("localStorage.setItem('ba-portfolio-theme', 'light')");
      await cdp.send('Page.reload', {});
      await new Promise((r) => setTimeout(r, 350));

      const preJsLightBg = await cdp.evalJson<string>('getComputedStyle(document.body).backgroundColor');
      assert.equal(preJsLightBg, 'rgb(250, 250, 250)', 'Pre-JS light canvas must paint #fafafa immediately');

      // Unblock JS, reset to dark, hydrate, and verify head-mounted stylesheet stays stable across SPA routes
      await cdp.evalJson("localStorage.removeItem('ba-portfolio-theme')");
      await cdp.send('Network.setBlockedURLs', { urls: [] });
      await cdp.navigate(`http://127.0.0.1:${port}/`);

      const hydrated = await cdp.evalJson<{
        headStyleCount: number;
        appStyleCount: number;
        bg: string;
      }>(`(() => ({
        headStyleCount: document.head.querySelectorAll('#portfolio-styles').length,
        appStyleCount: document.querySelectorAll('#app style').length,
        bg: getComputedStyle(document.body).backgroundColor,
      }))()`);

      assert.equal(hydrated.headStyleCount, 1, 'Main stylesheet must be mounted once in document.head');
      assert.equal(hydrated.appStyleCount, 0, 'Main stylesheet must not be duplicated or torn down inside #app');
      assert.equal(hydrated.bg, 'rgb(11, 12, 16)', 'Hydrated dark canvas must match pre-JS critical background exactly');

      // Verify first-visit default stays editorial gold (#e5a93c) with zero yellow-to-red flip
      await new Promise((r) => setTimeout(r, 250));
      const firstVisitTheme = await cdp.evalJson<{ accent: string; accentStrong: string; presetAttr: string | null }>(`(() => {
        const cs = getComputedStyle(document.documentElement);
        return {
          accent: cs.getPropertyValue('--accent').trim().toLowerCase(),
          accentStrong: cs.getPropertyValue('--accent-strong').trim().toLowerCase(),
          presetAttr: document.documentElement.getAttribute('data-theme-preset'),
        };
      })()`);
      assert.equal(firstVisitTheme.accent, '#e5a93c', 'First-visit --accent must stay editorial gold (#e5a93c)');
      assert.equal(firstVisitTheme.accentStrong, '#f2be5c', 'First-visit --accent-strong must stay editorial gold (#f2be5c)');
      assert.equal(firstVisitTheme.presetAttr, null, 'First-visit must not force midnight-cinema preset');

      // Verify explicitly saved custom preset applies inside boot prepare before first paint
      await cdp.evalJson("localStorage.setItem('ba-portfolio-theme-preset-v1', 'midnight-cinema')");
      await cdp.navigate(`http://127.0.0.1:${port}/`);
      const savedPresetTheme = await cdp.evalJson<{ presetAttr: string | null; sbcPrimary: string; accent: string }>(`(() => {
        const cs = getComputedStyle(document.documentElement);
        return {
          presetAttr: document.documentElement.getAttribute('data-theme-preset'),
          sbcPrimary: cs.getPropertyValue('--sbc-primary').trim().toLowerCase(),
          accent: cs.getPropertyValue('--accent').trim().toLowerCase(),
        };
      })()`);
      assert.equal(savedPresetTheme.presetAttr, 'midnight-cinema', 'Saved preset must apply before first paint');
      assert.ok(savedPresetTheme.sbcPrimary.length > 0 && savedPresetTheme.accent !== '#e5a93c', 'Saved preset must override default gold');
      await cdp.evalJson("localStorage.removeItem('ba-portfolio-theme-preset-v1')");

      // Click across SPA routes and verify #portfolio-styles stays stably mounted in head
      const afterNav = await cdp.evalJson<{ headStyleCount: number; appStyleCount: number; pathname: string }>(`(() => {
        const link = document.querySelector('a[data-route-id="systems"]');
        if (link instanceof HTMLElement) link.click();
        return {
          headStyleCount: document.head.querySelectorAll('#portfolio-styles').length,
          appStyleCount: document.querySelectorAll('#app style').length,
          pathname: location.pathname,
        };
      })()`);

      assert.equal(afterNav.pathname, '/systems');
      assert.equal(afterNav.headStyleCount, 1, 'SPA route transition must preserve #portfolio-styles in document.head');
      assert.equal(afterNav.appStyleCount, 0, 'SPA route transition must not inject duplicate <style> inside #app');

      // Verify ?lens=researcher deep-link tailors Overview hero copy & persists into /systems perspective tab
      await cdp.navigate(`http://127.0.0.1:${port}/?lens=researcher`);
      const lensOverview = await cdp.evalJson<{ headline: string; activeLens: string | null }>(`(() => ({
        headline: (document.querySelector('#hero-lens-headline')?.textContent || '').trim(),
        activeLens: document.querySelector('button[data-hero-lens][aria-selected="true"]')?.getAttribute('data-hero-lens') ?? null,
      }))()`);
      assert.equal(lensOverview.activeLens, 'researcher');
      assert.ok(lensOverview.headline.includes('GPU shaders'), `Expected researcher hero headline, got: ${lensOverview.headline}`);

      const lensSystemsTab = await cdp.evalJson<string | null>(`(() => {
        const link = document.querySelector('a[data-route-id="systems"]');
        if (link instanceof HTMLElement) link.click();
        return document.querySelector('#portfolio-persona-lens')?.activeRole ?? null;
      })()`);
      assert.equal(lensSystemsTab, 'researcher', 'Persisted ?lens=researcher must auto-select Academic / CS Researcher on /systems');

      const resetToDefault = await cdp.evalJson<{ systemsTab: string | null; searchAfterReset: string }>(`(() => {
        const lensEl = document.querySelector('#portfolio-persona-lens');
        if (lensEl) lensEl.expanded = true;
        lensEl?.shadowRoot?.querySelector('button[data-role-tab="default"]')?.click();
        const systemsTab = lensEl?.activeRole ?? null;
        const searchAfterReset = location.search;
        const homeBtn = document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/"]');
        if (homeBtn instanceof HTMLElement) homeBtn.click();
        return { systemsTab, searchAfterReset };
      })()`);
      let homeHeroLens: string | null = null;
      const deadline = Date.now() + 3000;
      while (Date.now() < deadline) {
        homeHeroLens = await cdp.evalJson<string | null>(
          `document.querySelector('button[data-hero-lens][aria-selected="true"]')?.getAttribute('data-hero-lens') ?? null`,
        );
        if (homeHeroLens !== null) break;
        await new Promise((r) => setTimeout(r, 40));
      }
      assert.equal(resetToDefault.systemsTab, 'default', 'Selecting Default in persistent role switcher on /systems must activate default tab');
      assert.equal(resetToDefault.searchAfterReset, '', 'Selecting Default must clear ?lens= query parameter');
      assert.equal(homeHeroLens, 'default', 'Navigating back to / after selecting Default must sync Home hero lens to default');
      assert.deepEqual(cdp.consumeErrors(), [], 'Zero-FOUC hydration & navigation must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[BUG-TOOLTIP-001] should anchor glossary tooltips to the viewport above sticky chrome inside transformed-card candidates', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping glossary tooltip containment probe.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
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
    const cdp = await launchCdpSession(chrome);

    try {
      const probes = [
        { route: '/packages', selector: '.pkg-link-card', width: 1280, height: 900, mobile: false, label: 'desktop Packages' },
        { route: '/packages', selector: '.pkg-link-card', width: 390, height: 844, mobile: true, label: 'mobile Packages' },
        { route: '/systems', selector: '.sys-card', width: 1280, height: 900, mobile: false, label: 'desktop Systems' },
      ] as const;

      for (const probe of probes) {
        await cdp.setViewport(probe.width, probe.height, probe.mobile);
        await cdp.navigate(`http://127.0.0.1:${port}${probe.route}`, 500);

        const target = await cdp.evalJson<{
          found: boolean;
          x: number;
          y: number;
          label: string;
          cardClass: string;
        }>(`(() => {
          const cards = Array.from(document.querySelectorAll('main#main ${probe.selector}'));
          for (const card of cards) {
            const terms = Array.from(card.querySelectorAll('sbc-glossary-term'));
            const term = terms.find((el) => /fsm/i.test(el.getAttribute('label') || el.textContent || ''));
            if (!term) continue;
            term.scrollIntoView({ block: 'center', behavior: 'instant' });
            const rect = term.getBoundingClientRect();
            return {
              found: true,
              x: rect.x + rect.width / 2,
              y: rect.y + rect.height / 2,
              label: term.getAttribute('label') || '',
              cardClass: String(card.className || ''),
            };
          }
          return { found: false, x: 0, y: 0, label: '', cardClass: '' };
        })()`);

        assert.equal(target.found, true, `Expected an FSM glossary term inside ${probe.selector} on ${probe.route} (${probe.label})`);

        await cdp.send('Input.dispatchMouseEvent', {
          type: 'mouseMoved',
          x: Math.round(target.x),
          y: Math.round(target.y),
        });
        await new Promise((resolve) => setTimeout(resolve, 500));

        const state = await cdp.evalJson<{
          hidden: boolean;
          visibility: string;
          display: string;
          tipTop: number;
          tipBottom: number;
          tipLeft: number;
          tipRight: number;
          triggerTop: number;
          triggerBottom: number;
          cardTransform: string;
          zIndex: number;
          headerZIndex: number;
          vw: number;
          vh: number;
        }>(`(() => {
          const cards = Array.from(document.querySelectorAll('main#main ${probe.selector}'));
          for (const card of cards) {
            const terms = Array.from(card.querySelectorAll('sbc-glossary-term'));
            const term = terms.find((el) => /fsm/i.test(el.getAttribute('label') || el.textContent || ''));
            const tip = term?.shadowRoot?.querySelector('.tip');
            const trigger = term?.shadowRoot?.querySelector('.term');
            if (!term || !tip || !trigger) continue;
            const tipRect = tip.getBoundingClientRect();
            const triggerRect = trigger.getBoundingClientRect();
            const tipStyle = getComputedStyle(tip);
            const header = document.querySelector('.site-header');
            return {
              hidden: tip.hidden,
              visibility: tipStyle.visibility,
              display: tipStyle.display,
              tipTop: tipRect.top,
              tipBottom: tipRect.bottom,
              tipLeft: tipRect.left,
              tipRight: tipRect.right,
              triggerTop: triggerRect.top,
              triggerBottom: triggerRect.bottom,
              cardTransform: getComputedStyle(card).transform,
              zIndex: Number(tipStyle.zIndex),
              headerZIndex: header ? Number(getComputedStyle(header).zIndex) : 0,
              vw: window.innerWidth,
              vh: window.innerHeight,
            };
          }
          return {
            hidden: true,
            visibility: 'hidden',
            display: 'none',
            tipTop: 0,
            tipBottom: 0,
            tipLeft: 0,
            tipRight: 0,
            triggerTop: 0,
            triggerBottom: 0,
            cardTransform: 'none',
            zIndex: 0,
            headerZIndex: 0,
            vw: window.innerWidth,
            vh: window.innerHeight,
          };
        })()`);

        const ctx = `${probe.label} ${probe.route}`;
        assert.equal(state.hidden, false, `Tooltip must be open on ${ctx}`);
        assert.equal(state.visibility, 'visible', `Tooltip must be visible on ${ctx}`);
        assert.notEqual(state.display, 'none', `Tooltip must render on ${ctx}`);
        assert.equal(state.cardTransform, 'none', `Card must not retain a transform containing block on ${ctx}`);
        const anchoredBelow = Math.abs(state.tipTop - (state.triggerBottom + 10)) <= 1.5;
        const anchoredAbove = Math.abs(state.tipBottom - (state.triggerTop - 10)) <= 1.5;
        assert.ok(anchoredBelow || anchoredAbove, `Tooltip must anchor next to trigger on ${ctx}; tipTop=${state.tipTop}, tipBottom=${state.tipBottom}, triggerTop=${state.triggerTop}, triggerBottom=${state.triggerBottom}`);
        assert.ok(state.tipLeft >= 7.5 && state.tipTop >= 7.5, `Tooltip must clamp inside top/left viewport edges on ${ctx}: left=${state.tipLeft}, top=${state.tipTop}`);
        assert.ok(state.tipRight <= state.vw - 7.5 && state.tipBottom <= state.vh - 7.5, `Tooltip must clamp inside bottom/right viewport edges on ${ctx}: right=${state.tipRight}, bottom=${state.tipBottom}, viewport=${state.vw}x${state.vh}`);
        assert.ok(state.zIndex > state.headerZIndex, `Tooltip z-index (${state.zIndex}) must sit above sticky header (${state.headerZIndex}) on ${ctx}`);
      }

      assert.deepEqual(cdp.consumeErrors(), [], 'Glossary tooltip probe must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[RFC-004-UX-RATCHET] should keep /systems walkthrough above fold, skip .pkg-value glossary, keep mobile role bar 1-row, and live-sync DOM via ecosystemStore', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping UX ratchet live check.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const rel = url.pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel || 'index.html');
      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(candidate)] || 'application/octet-stream' });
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
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1440, 900, false);
      await cdp.navigate(`http://127.0.0.1:${port}/systems`, 320);

      const sysMetrics = await cdp.evalJson<{
        wtTop: number;
        diagramTop: number;
        svgRuleText: string;
        hydratedRuleText: string;
        rfcCardRules: string;
        rfcCardVer: string;
      }>(`(() => {
        const wt = document.querySelector('button[data-walkthrough-step]')?.getBoundingClientRect();
        const diag = document.querySelector('.arch-diagram-card')?.getBoundingClientRect();
        const tspanBefore = document.querySelector('tspan[data-live-stat="rfc-rules"]')?.textContent || '';
        window.__PORTFOLIO_ECOSYSTEM_STORE__.hydrate({
          activeRfcCount: 8,
          executableRuleCount: 91,
          latestManifestVersion: 'v2.99',
          totalPublishedPackages: 67,
          packageVersions: { '@build-once-spa/governance': '0.99.0' },
          discoveredPackages: [{
            name: '@build-once-spa/azure-hosting',
            version: '0.1.0',
            description: 'Keyless Azure Static Web Apps hosting adapter.',
            npmUrl: 'https://www.npmjs.com/package/@build-once-spa/azure-hosting',
            githubUrl: 'https://github.com/build-once-spa/Build-Once-SPA-Platform',
          }],
        });
        window.__PORTFOLIO_ECOSYSTEM_STORE__.setReleaseManifest({ commitSha: 'cafe123456', releaseId: 'sha-cafe1234' });
        const tspanAfter = document.querySelector('tspan[data-live-stat="rfc-rules"]')?.textContent || '';
        const rfcCard = Array.from(document.querySelectorAll('.sys-card')).find((el) => /Engineering RFCs/.test(el.textContent || ''));
        return {
          wtTop: Math.round(wt?.top ?? 9999),
          diagramTop: Math.round(diag?.top ?? 0),
          svgRuleText: tspanBefore,
          hydratedRuleText: tspanAfter,
          rfcCardRules: rfcCard?.querySelector('[data-live-stat="rfc-rules"]')?.textContent || '',
          rfcCardVer: rfcCard?.querySelector('[data-live-stat="rfc-version"]')?.textContent || '',
        };
      })()`);

      assert.ok(sysMetrics.wtTop < 820, `Expected /systems walkthrough above fold at 1440x900, got top=${sysMetrics.wtTop}px`);
      assert.ok(sysMetrics.wtTop < sysMetrics.diagramTop, 'Expected interactive walkthrough to precede static topology diagram on /systems');
      assert.equal(sysMetrics.hydratedRuleText, '91', 'Expected SVG <tspan data-live-stat="rfc-rules"> to live-sync from ecosystemStore');
      assert.equal(sysMetrics.rfcCardRules, '91', 'Expected Engineering RFCs card rule count to live-sync');
      assert.equal(sysMetrics.rfcCardVer, 'v2.99', 'Expected Engineering RFCs card manifest tag to live-sync');

      await cdp.evalJson(`(() => { document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/packages"]')?.click(); return true; })()`);
      await new Promise((resolve) => setTimeout(resolve, 250));
      const pkgMetrics = await cdp.evalJson<{
        kickerGlossaryCount: number;
        govVer: string;
        navTotal: string;
        shaText: string;
        bosCount: string;
        azureCardOpacity: string;
      }>(`(() => {
        const azureCard = document.querySelector('[data-live-pkg-grid="build-once"] [data-live-pkg-card="@build-once-spa/azure-hosting"]');
        return {
          kickerGlossaryCount: document.querySelectorAll('.pkg-value sbc-glossary-term').length,
          govVer: document.querySelector('[data-live-pkg-ver="@build-once-spa/governance"]')?.textContent || '',
          navTotal: document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/packages"]')?.textContent?.match(/[0-9]+/)?.[0] || '',
          shaText: document.querySelector('#rt-sha')?.textContent || '',
          bosCount: document.querySelector('[data-live-stat="bos-pkg-count"]')?.textContent || '',
          azureCardOpacity: azureCard ? getComputedStyle(azureCard).opacity : '0',
        };
      })()`);

      assert.equal(pkgMetrics.kickerGlossaryCount, 0, 'Expected 0 glossary tooltip elements inside .pkg-value kickers');
      assert.equal(pkgMetrics.govVer, '0.99.0', 'Expected hydrated [data-live-pkg-ver] badge on /packages');
      assert.equal(pkgMetrics.navTotal, '67', 'Expected live package count inside nav');
      assert.equal(pkgMetrics.bosCount, '16', 'Expected live @build-once-spa/* count including newly discovered package');
      assert.equal(pkgMetrics.azureCardOpacity, '1', 'Expected dynamically discovered package card at opacity 1');
      assert.ok(pkgMetrics.shaText.includes('cafe1234'), 'Expected provenance SHA text in #rt-sha');

      await cdp.setViewport(390, 844, true);
      await cdp.evalJson(`(() => { document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/"]')?.click(); return true; })()`);
      await new Promise((resolve) => setTimeout(resolve, 250));
      const mobileMetrics = await cdp.evalJson<{
        summaryHeight: number;
        titleTop: number;
        chipTop: number;
        overflow: number;
        heroRules: string;
        heroTotal: string;
      }>(`(() => {
        const sr = document.querySelector('#portfolio-persona-lens')?.shadowRoot;
        const sum = sr?.querySelector('.lens-summary')?.getBoundingClientRect();
        const title = sr?.querySelector('.eyebrow')?.getBoundingClientRect();
        const chip = sr?.querySelector('.chip')?.getBoundingClientRect();
        return {
          summaryHeight: Math.round(sum?.height ?? 999),
          titleTop: Math.round(title?.top ?? 0),
          chipTop: Math.round(chip?.top ?? 999),
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          heroRules: document.querySelector('#hero-impact-metrics [data-live-stat="rfc-rules"]')?.textContent || '',
          heroTotal: document.querySelector('#hero-impact-metrics [data-live-stat="npm-total"]')?.textContent || '',
        };
      })()`);

      assert.ok(mobileMetrics.summaryHeight <= 112, `Expected compact role summary at 390px, got ${mobileMetrics.summaryHeight}px`);
      assert.ok(mobileMetrics.titleTop > 0 && mobileMetrics.chipTop > 0, 'Role title and Click to Expand chip must be visible at 390px');
      assert.ok(mobileMetrics.overflow <= 0, `Expected 0 mobile overflow, got ${mobileMetrics.overflow}px`);
      assert.equal(mobileMetrics.heroRules, '91', 'Expected Overview impact card rule count to live-sync');
      assert.equal(mobileMetrics.heroTotal, '67', 'Expected Overview impact card npm package total to live-sync');
      assert.deepEqual(cdp.consumeErrors(), [], 'UX ratchet live probe must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-INT-004] should announce polite filter result counts, link tabs to tabpanels, and show explicit empty states', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.diagnostic('Headless Chrome unavailable; skipping filter result-announcement probe.');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const rel = url.pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel || 'index.html');
      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(candidate)] || 'application/octet-stream' });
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
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1280, 720, false);
      await cdp.navigate(`http://127.0.0.1:${port}/systems`, 320);

      const initialStatus = await cdp.evalJson<string>(`(() => {
        const tabs = Array.from(document.querySelectorAll('button[data-filter]'));
        const status = document.querySelector('#systems-filter-status');
        const initial = status?.textContent || '';
        const allTab = tabs[0];
        allTab?.focus();
        allTab?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        return initial;
      })()`);
      await new Promise((r) => setTimeout(r, 80));

      const systems = await cdp.evalJson<{
        initialStatus: string;
        tabCount: number;
        allControlsLinked: boolean;
        statusRole: string | null;
        statusLive: string | null;
        panelRole: string | null;
        panelLabelledBy: string | null;
        selectedId: string | null;
        selectedFilter: string | null;
        visibleCards: number;
        totalCards: number;
        focusId: string | null;
        selectedButtonFocused: boolean;
        statusText: string;
        statusNodeStableOnRepeat: boolean;
        emptyHidden: boolean;
      }>(`(() => {
        const tabs = Array.from(document.querySelectorAll('button[data-filter]'));
        const status = document.querySelector('#systems-filter-status');
        const empty = document.querySelector('#systems-filter-empty');
        const panel = document.querySelector('#systems-filter-panel');
        const selected = document.querySelector('button[data-filter][aria-selected="true"]');
        const nodeBefore = status?.firstChild;
        if (selected instanceof HTMLElement) selected.click();
        return {
          initialStatus: ${JSON.stringify('')},
          tabCount: tabs.length,
          allControlsLinked: tabs.length > 0 && tabs.every((tab) => tab.getAttribute('aria-controls') === 'systems-filter-panel'),
          statusRole: status?.getAttribute('role') || null,
          statusLive: status?.getAttribute('aria-live') || null,
          panelRole: panel?.getAttribute('role') || null,
          panelLabelledBy: panel?.getAttribute('aria-labelledby') || null,
          selectedId: selected?.id || null,
          selectedFilter: selected?.getAttribute('data-filter') || null,
          visibleCards: Array.from(document.querySelectorAll('.sys-card')).filter((card) => !card.hidden).length,
          totalCards: document.querySelectorAll('.sys-card').length,
          focusId: document.activeElement?.id || null,
          selectedButtonFocused: document.activeElement === selected,
          statusText: status?.textContent || '',
          statusNodeStableOnRepeat: Boolean(status && nodeBefore && status.firstChild === nodeBefore),
          emptyHidden: Boolean(empty?.hidden),
        };
      })()`);

      assert.equal(initialStatus, 'Showing 10 of 10 systems · All');
      assert.equal(systems.tabCount, 7);
      assert.equal(systems.allControlsLinked, true, 'All systems filter tabs must reference the results tabpanel via aria-controls');
      assert.equal(systems.statusRole, 'status');
      assert.equal(systems.statusLive, 'polite');
      assert.equal(systems.panelRole, 'tabpanel');
      assert.equal(systems.panelLabelledBy, 'systems-filter-tab-streaming');
      assert.equal(systems.selectedId, 'systems-filter-tab-streaming');
      assert.equal(systems.selectedFilter, 'streaming');
      assert.equal(systems.visibleCards, 2);
      assert.equal(systems.totalCards, 10);
      assert.equal(systems.focusId, 'systems-filter-tab-streaming', 'ArrowRight must keep focus on the newly selected filter tab');
      assert.equal(systems.selectedButtonFocused, true);
      assert.equal(systems.statusText, 'Showing 2 of 10 systems · Streaming & TV');
      assert.equal(systems.statusNodeStableOnRepeat, true, 'Re-selecting the active filter must not rewrite the live region');
      assert.equal(systems.emptyHidden, true);

      await cdp.evalJson(`(() => {
        Array.from(document.querySelectorAll('.sys-card')).forEach((card) => card.setAttribute('data-categories', 'none'));
        const tab = document.querySelector('button[data-filter="healthcare"]');
        tab?.focus();
        if (tab instanceof HTMLElement) tab.click();
        return true;
      })()`);
      await new Promise((r) => setTimeout(r, 80));

      const systemsEmpty = await cdp.evalJson<{
        statusText: string;
        visibleCards: number;
        emptyHidden: boolean;
        emptyText: string;
        panelLabelledBy: string | null;
        focusId: string | null;
      }>(`(() => {
        const empty = document.querySelector('#systems-filter-empty');
        return {
          statusText: document.querySelector('#systems-filter-status')?.textContent || '',
          visibleCards: Array.from(document.querySelectorAll('.sys-card')).filter((card) => !card.hidden).length,
          emptyHidden: Boolean(empty?.hidden),
          emptyText: empty?.textContent || '',
          panelLabelledBy: document.querySelector('#systems-filter-panel')?.getAttribute('aria-labelledby') || null,
          focusId: document.activeElement?.id || null,
        };
      })()`);

      assert.equal(systemsEmpty.statusText, 'Showing 0 of 10 systems · Healthcare & Bio');
      assert.equal(systemsEmpty.visibleCards, 0);
      assert.equal(systemsEmpty.emptyHidden, false, 'Zero matching systems must reveal the explicit empty state');
      assert.match(systemsEmpty.emptyText, /No systems match this domain filter/);
      assert.equal(systemsEmpty.panelLabelledBy, 'systems-filter-tab-healthcare');
      assert.equal(systemsEmpty.focusId, 'systems-filter-tab-healthcare');

      await cdp.navigate(`http://127.0.0.1:${port}/impact`, 320);

      const impactInitialStatus = await cdp.evalJson<string>(`(() => {
        const status = document.querySelector('#impact-filter-status');
        const initial = status?.textContent || '';
        const companyTab = document.querySelector('button[data-company-filter="crunchyroll"]');
        companyTab?.focus();
        if (companyTab instanceof HTMLElement) companyTab.click();
        return initial;
      })()`);
      await new Promise((r) => setTimeout(r, 80));

      const impact = await cdp.evalJson<{
        tabCount: number;
        allControlsLinked: boolean;
        statusRole: string | null;
        statusLive: string | null;
        panelRole: string | null;
        panelLabelledBy: string | null;
        selectedId: string | null;
        visibleCards: number;
        totalCards: number;
        focusId: string | null;
        selectedButtonFocused: boolean;
        statusText: string;
        statusNodeStableOnRepeat: boolean;
        emptyHidden: boolean;
      }>(`(() => {
        const tabs = Array.from(document.querySelectorAll('button[data-company-filter]'));
        const status = document.querySelector('#impact-filter-status');
        const empty = document.querySelector('#impact-filter-empty');
        const panel = document.querySelector('#impact-filter-panel');
        const selected = document.querySelector('button[data-company-filter][aria-selected="true"]');
        const nodeBefore = status?.firstChild;
        if (selected instanceof HTMLElement) selected.click();
        return {
          tabCount: tabs.length,
          allControlsLinked: tabs.length > 0 && tabs.every((tab) => tab.getAttribute('aria-controls') === 'impact-filter-panel'),
          statusRole: status?.getAttribute('role') || null,
          statusLive: status?.getAttribute('aria-live') || null,
          panelRole: panel?.getAttribute('role') || null,
          panelLabelledBy: panel?.getAttribute('aria-labelledby') || null,
          selectedId: selected?.id || null,
          visibleCards: Array.from(document.querySelectorAll('.deliv-card')).filter((card) => !card.hidden).length,
          totalCards: document.querySelectorAll('.deliv-card').length,
          focusId: document.activeElement?.id || null,
          selectedButtonFocused: document.activeElement === selected,
          statusText: status?.textContent || '',
          statusNodeStableOnRepeat: Boolean(status && nodeBefore && status.firstChild === nodeBefore),
          emptyHidden: Boolean(empty?.hidden),
        };
      })()`);

      assert.equal(impactInitialStatus, 'Showing 9 of 9 deliverables · All Sony Streaming');
      assert.equal(impact.tabCount, 3);
      assert.equal(impact.allControlsLinked, true, 'All company filter tabs must reference the results tabpanel via aria-controls');
      assert.equal(impact.statusRole, 'status');
      assert.equal(impact.statusLive, 'polite');
      assert.equal(impact.panelRole, 'tabpanel');
      assert.equal(impact.panelLabelledBy, 'impact-filter-tab-crunchyroll');
      assert.equal(impact.selectedId, 'impact-filter-tab-crunchyroll');
      assert.equal(impact.visibleCards, 5);
      assert.equal(impact.totalCards, 9);
      assert.equal(impact.focusId, 'impact-filter-tab-crunchyroll');
      assert.equal(impact.selectedButtonFocused, true);
      assert.equal(impact.statusText, 'Showing 5 of 9 deliverables · Crunchyroll');
      assert.equal(impact.statusNodeStableOnRepeat, true);
      assert.equal(impact.emptyHidden, true);

      await cdp.evalJson(`(() => {
        Array.from(document.querySelectorAll('.deliv-card')).forEach((card) => card.setAttribute('data-company', 'none'));
        const tab = document.querySelector('button[data-company-filter="funimation"]');
        if (tab instanceof HTMLElement) tab.click();
        return true;
      })()`);
      await new Promise((r) => setTimeout(r, 80));

      const impactEmpty = await cdp.evalJson<{
        statusText: string;
        visibleCards: number;
        emptyHidden: boolean;
        emptyText: string;
        panelLabelledBy: string | null;
      }>(`(() => {
        const empty = document.querySelector('#impact-filter-empty');
        return {
          statusText: document.querySelector('#impact-filter-status')?.textContent || '',
          visibleCards: Array.from(document.querySelectorAll('.deliv-card')).filter((card) => !card.hidden).length,
          emptyHidden: Boolean(empty?.hidden),
          emptyText: empty?.textContent || '',
          panelLabelledBy: document.querySelector('#impact-filter-panel')?.getAttribute('aria-labelledby') || null,
        };
      })()`);

      assert.equal(impactEmpty.statusText, 'Showing 0 of 9 deliverables · Funimation');
      assert.equal(impactEmpty.visibleCards, 0);
      assert.equal(impactEmpty.emptyHidden, false, 'Zero matching deliverables must reveal the explicit empty state');
      assert.match(impactEmpty.emptyText, /No deliverables match this company filter/);
      assert.equal(impactEmpty.panelLabelledBy, 'impact-filter-tab-funimation');
      assert.deepEqual(cdp.consumeErrors(), [], 'Filter result-announcement probe must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
      });
    }
  });

  it('[SPEC-INT-004] should execute Guided Tour sweep, jwks probe, all-done toast, and persist dismiss across reload', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.skip('No local headless Chrome binary found on PATH or standard macOS/Linux locations');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const rel = reqUrl.pathname === '/' ? 'index.html' : reqUrl.pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel);
      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(candidate)] || 'application/octet-stream' });
          res.end(await fsp.readFile(candidate));
          return;
        }
      } catch {
        /* SPA fallback */
      }
      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise<void>((resolve) => { server.listen(0, '127.0.0.1', () => resolve()); });
    const { port } = server.address() as AddressInfo;
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1280, 720, false);
      await cdp.navigate(`http://127.0.0.1:${port}/`, 320);

      const sweepStep = await cdp.evalJson<{
        pathnameAfterSweep: string;
        inspectorOpen: boolean;
        sweepDone: boolean;
        hasSweepToast: boolean;
      }>(`(() => {
        const tour = document.querySelector('#portfolio-guided-tour');
        const sweepBtn = tour?.shadowRoot?.querySelector('button[data-tour-action="sweep"]');
        if (sweepBtn instanceof HTMLElement) sweepBtn.click();
        const insp = document.querySelector('#portfolio-layout-inspector');
        const notifsText = document.querySelector('#portfolio-notifs')?.shadowRoot?.textContent || '';
        return {
          pathnameAfterSweep: location.pathname,
          inspectorOpen: Boolean(insp?.open),
          sweepDone: Boolean(tour?.getState?.().completedSteps?.includes('sweep')),
          hasSweepToast: notifsText.includes('0→1 Sweep'),
        };
      })()`);

      assert.equal(sweepStep.pathnameAfterSweep, '/', 'Sweep step must stay on / without routing to /systems');
      assert.equal(sweepStep.inspectorOpen, true, 'Sweep step must open <sbc-layout-inspector>');
      assert.equal(sweepStep.sweepDone, true, 'Sweep step must complete via sbc-layout-inspector-sweep');
      assert.equal(sweepStep.hasSweepToast, true, 'Sweep step must push a concise summary toast');

      await cdp.evalJson<void>(`(() => {
        const tour = document.querySelector('#portfolio-guided-tour');
        const roleBtn = tour?.shadowRoot?.querySelector('button[data-tour-action="role"]');
        const inspBtn = tour?.shadowRoot?.querySelector('button[data-tour-action="inspector"]');
        const jwksBtn = tour?.shadowRoot?.querySelector('button[data-tour-action="jwks"]');
        if (roleBtn instanceof HTMLElement) roleBtn.click();
        if (inspBtn instanceof HTMLElement) inspBtn.click();
        if (jwksBtn instanceof HTMLElement) jwksBtn.click();
      })()`);

      const deadline = Date.now() + 6000;
      while (Date.now() < deadline) {
        const done = await cdp.evalJson<boolean>(`Boolean(document.querySelector('#portfolio-guided-tour')?.getState?.().allDone)`);
        if (done) break;
        await new Promise((r) => setTimeout(r, 150));
      }

      const afterJwks = await cdp.evalJson<{
        pathname: string;
        allDone: boolean;
        hasAllDoneToast: boolean;
        tourSlotHidden: boolean;
        duplicateTourBarCount: number;
        overflow: number;
        dismissedPersisted: boolean;
      }>(`(() => {
        const tour = document.querySelector('#portfolio-guided-tour');
        const tourSlot = document.querySelector('#portfolio-tour-slot');
        const notifsText = document.querySelector('#portfolio-notifs')?.shadowRoot?.textContent || '';
        const duplicateTourBarCount = document.querySelectorAll('#guided-tour-bar').length;
        const tourSlotHidden = Boolean(tourSlot?.hidden);
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        const dismissBtn = tour?.shadowRoot?.querySelector('.dismiss');
        if (dismissBtn instanceof HTMLElement) dismissBtn.click();
        return {
          pathname: location.pathname,
          allDone: Boolean(tour?.getState?.().allDone),
          hasAllDoneToast: notifsText.includes('All 4 live proofs verified!'),
          tourSlotHidden,
          duplicateTourBarCount,
          overflow,
          dismissedPersisted: window.sessionStorage.getItem('ba-portfolio-tour-v1') === '1',
        };
      })()`);

      assert.equal(afterJwks.pathname, '/systems', 'JWKS step must navigate to /systems');
      assert.equal(afterJwks.tourSlotHidden, false, '#portfolio-tour-slot must remain visible on /systems');
      assert.equal(afterJwks.duplicateTourBarCount, 0, 'Must have 0 duplicate legacy #guided-tour-bar elements');
      assert.ok(afterJwks.overflow <= 0, `Expected 0 horizontal overflow on /systems, got ${afterJwks.overflow}px`);
      assert.equal(afterJwks.allDone, true, 'Completing JWKS probe must mark all 4 tour steps complete');
      assert.equal(afterJwks.hasAllDoneToast, true, 'Completing all 4 steps must push "All 4 live proofs verified!" toast');
      assert.equal(afterJwks.dismissedPersisted, true, 'Dismissing tour must persist to sessionStorage');

      const pollString = async (expr: string, timeoutMs = 3000): Promise<string> => {
        const end = Date.now() + timeoutMs;
        while (Date.now() < end) {
          const val = await cdp.evalJson<string>(expr);
          if (val) return val;
          await new Promise((r) => setTimeout(r, 40));
        }
        return await cdp.evalJson<string>(expr);
      };

      await cdp.evalJson(`(() => { document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/"]')?.click(); return true; })()`);
      const heroCount = await pollString(`document.querySelector('#hero-impact-metrics [data-live-stat="npm-total"]')?.textContent || ''`);
      const navCount = await cdp.evalJson<string>(`document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/packages"]')?.textContent?.match(/[0-9]+/)?.[0] || ''`);
      await cdp.evalJson(`(() => { document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/tooling"]')?.click(); return true; })()`);
      const footerCount = await pollString(`document.querySelector('#portfolio-footer a[data-route-id="packages"]')?.textContent?.match(/[0-9]+/)?.[0] || ''`);
      await cdp.evalJson(`(() => { document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/packages"]')?.click(); return true; })()`);
      const titleCount = await pollString(`document.title.match(/[0-9]+/)?.[0] || ''`);
      const parity = { navCount, heroCount, footerCount, titleCount };
      assert.ok(Number(parity.navCount) >= 23, 'Nav package count must be populated');
      assert.equal(parity.heroCount, parity.navCount, 'Hero npm-total must match nav package count');
      assert.equal(parity.footerCount, parity.navCount, 'Footer Next link must match nav package count');
      assert.equal(parity.titleCount, parity.navCount, 'document.title on /packages must match nav package count');

      await cdp.navigate(`http://127.0.0.1:${port}/`, 320);
      const afterReload = await cdp.evalJson<{ tourHidden: boolean }>(`(() => {
        const tour = document.querySelector('#portfolio-guided-tour');
        return { tourHidden: Boolean(tour?.hidden) };
      })()`);
      assert.equal(afterReload.tourHidden, true, 'Dismissed tour must remain hidden across reload');
      assert.deepEqual(cdp.consumeErrors(), [], 'Guided Tour E2E must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => { server.close(() => resolve()); });
    }
  });

  it('[UX-ABOVE-FOLD-001] owns above-the-fold on desktop & mobile and styles hero persona-lens pills', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.skip('No local headless Chrome binary found on PATH or standard macOS/Linux locations');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const rel = reqUrl.pathname === '/' ? 'index.html' : reqUrl.pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel);
      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(candidate)] || 'application/octet-stream' });
          res.end(await fsp.readFile(candidate));
          return;
        }
      } catch {
        /* SPA fallback */
      }
      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise<void>((resolve) => { server.listen(0, '127.0.0.1', () => resolve()); });
    const { port } = server.address() as AddressInfo;
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1440, 900, false);
      await cdp.navigate(`http://127.0.0.1:${port}/`, 320);

      const desktop = await cdp.evalJson<{
        headlineTop: number;
        heroBottom: number;
        tourSlotTop: number;
        tourSlotHidden: boolean;
        lensBorderStyle: string;
        lensBorderRadius: string;
        lensBg: string;
        overflow: number;
      }>(`(() => {
        const headline = document.querySelector('#hero-lens-headline')?.getBoundingClientRect();
        const hero = document.querySelector('.hero')?.getBoundingClientRect();
        const tourSlot = document.querySelector('#portfolio-tour-slot');
        const tourRect = tourSlot?.getBoundingClientRect();
        const pill = document.querySelector('button[data-hero-lens]');
        const cs = pill ? getComputedStyle(pill) : null;
        return {
          headlineTop: Math.round(headline?.top ?? 9999),
          heroBottom: Math.round(hero?.bottom ?? 0),
          tourSlotTop: Math.round(tourRect?.top ?? 0),
          tourSlotHidden: Boolean(tourSlot?.hidden),
          lensBorderStyle: cs?.borderTopStyle ?? 'outset',
          lensBorderRadius: cs?.borderTopLeftRadius ?? '0px',
          lensBg: cs?.backgroundColor ?? 'rgba(0, 0, 0, 0)',
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      })()`);

      assert.ok(desktop.headlineTop < 260, `Desktop Hero headline must be above the fold (top=${desktop.headlineTop}px)`);
      assert.notEqual(desktop.lensBorderStyle, 'outset', 'Hero lens pill must not use browser default outset border');
      assert.notEqual(desktop.lensBorderRadius, '0px', 'Hero lens pill must have pill border-radius');
      assert.notEqual(desktop.lensBg, 'rgba(0, 0, 0, 0)', 'Hero lens pill must have styled background');
      assert.equal(desktop.tourSlotHidden, false, '#portfolio-tour-slot must be visible on /');
      assert.ok(desktop.tourSlotTop > desktop.heroBottom, '#portfolio-tour-slot must render below .hero on /');
      assert.ok(desktop.overflow <= 0, `Expected 0 desktop horizontal overflow, got ${desktop.overflow}px`);

      await cdp.setViewport(390, 844, true);
      await new Promise((r) => setTimeout(r, 150));

      const mobile = await cdp.evalJson<{
        headlineTop: number;
        heroBottom: number;
        tourSlotTop: number;
        tourSlotHidden: boolean;
        lensBorderStyle: string;
        overflow: number;
      }>(`(() => {
        const headline = document.querySelector('#hero-lens-headline')?.getBoundingClientRect();
        const hero = document.querySelector('.hero')?.getBoundingClientRect();
        const tourSlot = document.querySelector('#portfolio-tour-slot');
        const tourRect = tourSlot?.getBoundingClientRect();
        const pill = document.querySelector('button[data-hero-lens]');
        const cs = pill ? getComputedStyle(pill) : null;
        return {
          headlineTop: Math.round(headline?.top ?? 9999),
          heroBottom: Math.round(hero?.bottom ?? 0),
          tourSlotTop: Math.round(tourRect?.top ?? 0),
          tourSlotHidden: Boolean(tourSlot?.hidden),
          lensBorderStyle: cs?.borderTopStyle ?? 'outset',
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        };
      })()`);

      assert.ok(mobile.headlineTop < 260, `Mobile Hero headline must be < 260px (got ${mobile.headlineTop}px)`);
      assert.notEqual(mobile.lensBorderStyle, 'outset', 'Mobile hero lens pill must not use default outset border');
      assert.equal(mobile.tourSlotHidden, false, '#portfolio-tour-slot must be visible on / at mobile width');
      assert.ok(mobile.tourSlotTop > mobile.heroBottom, '#portfolio-tour-slot must render below .hero on mobile /');
      assert.ok(mobile.overflow <= 0, `Expected 0 mobile horizontal overflow, got ${mobile.overflow}px`);

      await cdp.evalJson(`(() => { document.querySelector('#portfolio-nav')?.shadowRoot?.querySelector('button[data-path="/systems"]')?.click(); return true; })()`);
      await new Promise((r) => setTimeout(r, 120));
      const systems = await cdp.evalJson<{ pathname: string; tourSlotHidden: boolean; overflow: number }>(`(() => ({
        pathname: location.pathname,
        tourSlotHidden: Boolean(document.querySelector('#portfolio-tour-slot')?.hidden),
        overflow: document.documentElement.scrollWidth - window.innerWidth,
      }))()`);

      assert.equal(systems.pathname, '/systems');
      assert.equal(systems.tourSlotHidden, false, '#portfolio-tour-slot must remain visible on /systems');
      assert.ok(systems.overflow <= 0, `Expected 0 horizontal overflow on /systems, got ${systems.overflow}px`);
      assert.deepEqual(cdp.consumeErrors(), [], 'Above-the-fold & role-strip E2E must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => { server.close(() => resolve()); });
    }
  });

  it('[SPEC-LIVE-AUDIT-001] evaluates LIVE_BOX_AUDIT_EXPR in live headless Chrome with Shadow DOM <sbc-side-nav> links', async (t) => {
    const chrome = findChromeBinary();
    if (!chrome) {
      t.skip('No local headless Chrome binary found on PATH or standard macOS/Linux locations');
      return;
    }

    const server = http.createServer(async (req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const rel = reqUrl.pathname === '/' ? 'index.html' : reqUrl.pathname.replace(/^\/+/, '');
      const candidate = path.join(DIST_DIR, rel);
      try {
        const stat = await fsp.stat(candidate);
        if (stat.isFile()) {
          res.writeHead(200, { 'Content-Type': MIME_TYPES[path.extname(candidate)] || 'application/octet-stream' });
          res.end(await fsp.readFile(candidate));
          return;
        }
      } catch {
        /* SPA fallback */
      }
      res.writeHead(200, { 'Content-Type': MIME_TYPES['.html'] });
      res.end(await fsp.readFile(path.join(DIST_DIR, 'index.html')));
    });

    await new Promise<void>((resolve) => { server.listen(0, '127.0.0.1', () => resolve()); });
    const { port } = server.address() as AddressInfo;
    const cdp = await launchCdpSession(chrome);

    try {
      await cdp.setViewport(1440, 900, false);
      await cdp.navigate(`http://127.0.0.1:${port}/`, 320);

      const audit = await cdp.evalJson<{
        len: number;
        overflow: number;
        navLinks: number;
        svgLeaks: string[];
        htmlEscapes: string[];
        stuckOpacity: string[];
      }>(LIVE_BOX_AUDIT_EXPR);

      assert.ok(audit.navLinks >= 3, `Expected navLinks >= 3 (including <sbc-side-nav> Shadow DOM), got ${audit.navLinks}`);
      assert.equal(audit.overflow, 0, `Expected overflow === 0, got ${audit.overflow}`);
      assert.equal(audit.svgLeaks.length, 0, `Expected svgLeaks.length === 0, got ${audit.svgLeaks.join('; ')}`);
      assert.equal(audit.htmlEscapes.length, 0, `Expected htmlEscapes.length === 0, got ${audit.htmlEscapes.join('; ')}`);
      assert.equal(audit.stuckOpacity.length, 0, `Expected stuckOpacity.length === 0, got ${audit.stuckOpacity.join('; ')}`);
      assert.deepEqual(cdp.consumeErrors(), [], 'LIVE_BOX_AUDIT_EXPR E2E must emit 0 console/page errors');
    } finally {
      await cdp.close();
      server.closeAllConnections();
      await new Promise<void>((resolve) => { server.close(() => resolve()); });
    }
  });
});
