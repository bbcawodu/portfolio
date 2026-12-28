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
import { scaleToContainerWidth } from '../dist-lib/index.js';
import {
  BOX_CONTAINMENT_AUDIT_EXPR,
  launchCdpSession,
  type BoxContainmentMetrics,
} from './cdpProbeHelper.ts';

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

interface InteractionProbeMetrics {
  skipHref: string | null;
  hasMainTarget: boolean;
  navFocusMoved: boolean;
  filterAfterArrowRight: string | null;
  filterVisibleCount: number;
  filterSingleRowOnDesktop: boolean;
  previewImgsAllEager: boolean;
  wtAfterEnd: string | null;
  wtActivePanel: string | null;
  perspectiveTabCount: number;
  perspectiveCollapsedByDefault: boolean;
  perspectiveInitialVisibleCount: number;
  perspectiveAfterArrowRight: string | null;
  perspectiveAfterEnd: string | null;
  perspectiveBadgeAfterEnd: string | null;
  perspectiveVisibleAfterEnd: number;
  glossaryTermCount: number;
  tourRoleAutoChecked: boolean;
  tourInspectorAutoChecked: boolean;
  tourSweepAutoChecked: boolean;
  tourDismissedOnClick: boolean;
  inspectorHiddenByDefault: boolean;
  inspectorOpenedByShiftD: boolean;
  inspectorInertWhenStrictOn: boolean;
  inspectorReasonVisibleWhenStrictOn: boolean;
  inspectorEnabledWhenStrictOff: boolean;
  inspectorReasonHiddenWhenStrictOff: boolean;
  inspectorLandscapeHeroDensity: string | null;
  inspectorAfterRotateMode: string | null;
  inspectorTvMode: string | null;
  inspectorSweepText: string | null;
  inspectorStrictRestored: boolean;
  inspectorClosedOnEscape: boolean;
  drawerOpenedFocusInside: boolean;
  drawerClosedOnEscape: boolean;
  drawerRestoredFocus: boolean;
  errors: string[];
}

function buildInteractHarnessHtml(route: string, width: number, height: number): string {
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
    const filterTops = filterBtns.map((b) => Math.round(b.getBoundingClientRect().top));
    const filterSingleRowOnDesktop = filterTops.length > 0 && Math.max(...filterTops) - Math.min(...filterTops) <= 2;
    const previewImgs = Array.from(d.querySelectorAll('.sys-preview img'));
    const previewImgsAllEager = previewImgs.length > 0 && previewImgs.every((img) => img.getAttribute('loading') === 'eager');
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

    const pDisclosure = d.querySelector('#role-perspectives');
    const perspectiveCollapsedByDefault = Boolean(pDisclosure && !pDisclosure.open);
    if (pDisclosure) pDisclosure.open = true;
    const pTabs = Array.from(d.querySelectorAll('button[data-perspective-tab]'));
    const pPanels = Array.from(d.querySelectorAll('[data-perspective-panel]'));
    const perspectiveTabCount = pTabs.length;
    const perspectiveInitialVisibleCount = pPanels.filter((p) => !p.hidden).length;
    let perspectiveAfterArrowRight = null;
    let perspectiveAfterEnd = null;
    let perspectiveBadgeAfterEnd = null;
    let perspectiveVisibleAfterEnd = 0;
    if (pTabs.length === 7) {
      pTabs[0].focus();
      pTabs[0].dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      const afterArrow = d.querySelector('button[data-perspective-tab][aria-selected="true"]');
      perspectiveAfterArrowRight = afterArrow ? afterArrow.getAttribute('data-perspective-tab') : null;
      afterArrow.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      const afterEnd = d.querySelector('button[data-perspective-tab][aria-selected="true"]');
      perspectiveAfterEnd = afterEnd ? afterEnd.getAttribute('data-perspective-tab') : null;
      perspectiveBadgeAfterEnd = d.querySelector('#perspective-active-role')?.textContent?.trim() || null;
      perspectiveVisibleAfterEnd = pPanels.filter((p) => !p.hidden).length;
    }

    const glossaryTermCount = d.querySelectorAll('main#main sbc-glossary-term').length;

    const inspector = d.querySelector('#layout-inspector-drawer');
    const inspectorHiddenByDefault = Boolean(inspector && inspector.hidden);
    let inspectorOpenedByShiftD = false;
    let inspectorInertWhenStrictOn = false;
    let inspectorReasonVisibleWhenStrictOn = false;
    let inspectorEnabledWhenStrictOff = false;
    let inspectorReasonHiddenWhenStrictOff = false;
    let inspectorLandscapeHeroDensity = null;
    let inspectorAfterRotateMode = null;
    let inspectorTvMode = null;
    let inspectorSweepText = null;
    let inspectorStrictRestored = false;
    let inspectorClosedOnEscape = false;
    if (inspector) {
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'D', shiftKey: true, bubbles: true }));
      inspectorOpenedByShiftD = !inspector.hidden;
      const reasonEl = d.querySelector('#inspector-strict-reason');
      const strictBtn = d.querySelector('#inspector-strict-toggle');
      const inertControls = [
        ...Array.from(d.querySelectorAll('button[data-layout-preset]')),
        d.querySelector('#inspector-width'),
        d.querySelector('#inspector-height'),
        d.querySelector('#inspector-rotate-btn'),
        d.querySelector('#inspector-scale-range'),
      ].filter(Boolean);
      inspectorInertWhenStrictOn = inertControls.length > 0 && inertControls.every((el) => el.disabled && el.getAttribute('aria-disabled') === 'true');
      inspectorReasonVisibleWhenStrictOn = Boolean(reasonEl && !reasonEl.hidden);

      strictBtn && strictBtn.click();
      inspectorEnabledWhenStrictOff = inertControls.length > 0 && inertControls.every((el) => !el.disabled && el.getAttribute('aria-disabled') === 'false');
      inspectorReasonHiddenWhenStrictOff = Boolean(reasonEl && reasonEl.hidden);

      const landscapeBtn = d.querySelector('button[data-layout-preset="mobile-landscape"]');
      landscapeBtn && landscapeBtn.click();
      inspectorLandscapeHeroDensity = d.documentElement.getAttribute('data-hero-density');
      const rotateBtn = d.querySelector('#inspector-rotate-btn');
      rotateBtn && rotateBtn.click();
      inspectorAfterRotateMode = d.documentElement.getAttribute('data-layout-mode');
      const tvBtn = d.querySelector('button[data-layout-preset="tv-1080p"]');
      tvBtn && tvBtn.click();
      inspectorTvMode = d.documentElement.getAttribute('data-layout-mode');
      const sweepBtn = d.querySelector('#inspector-sweep-btn');
      sweepBtn && sweepBtn.click();
      const sweepStatus = d.querySelector('#inspector-sweep-status');
      inspectorSweepText = sweepStatus ? sweepStatus.textContent : null;
      strictBtn && strictBtn.click();
      inspectorStrictRestored = d.documentElement.getAttribute('data-layout-strict') === 'true';
      w.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      inspectorClosedOnEscape = inspector.hidden;
    }

    const tourBar = d.querySelector('#guided-tour-bar');
    const tourRoleAutoChecked = Boolean(d.querySelector('button[data-tour-step="role"][data-tour-done="true"]'));
    const tourInspectorAutoChecked = Boolean(d.querySelector('button[data-tour-step="inspector"][data-tour-done="true"]'));
    const tourSweepAutoChecked = Boolean(d.querySelector('button[data-tour-step="sweep"][data-tour-done="true"]'));
    const tourDismissBtn = d.querySelector('#guided-tour-dismiss');
    if (tourDismissBtn) tourDismissBtn.click();
    const tourDismissedOnClick = Boolean(tourBar && tourBar.hidden);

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
      filterSingleRowOnDesktop,
      previewImgsAllEager,
      wtAfterEnd,
      wtActivePanel,
      perspectiveTabCount,
      perspectiveCollapsedByDefault,
      perspectiveInitialVisibleCount,
      perspectiveAfterArrowRight,
      perspectiveAfterEnd,
      perspectiveBadgeAfterEnd,
      perspectiveVisibleAfterEnd,
      glossaryTermCount,
      tourRoleAutoChecked,
      tourInspectorAutoChecked,
      tourSweepAutoChecked,
      tourDismissedOnClick,
      inspectorHiddenByDefault,
      inspectorOpenedByShiftD,
      inspectorInertWhenStrictOn,
      inspectorReasonVisibleWhenStrictOn,
      inspectorEnabledWhenStrictOff,
      inspectorReasonHiddenWhenStrictOff,
      inspectorLandscapeHeroDensity,
      inspectorAfterRotateMode,
      inspectorTvMode,
      inspectorSweepText,
      inspectorStrictRestored,
      inspectorClosedOnEscape,
      drawerOpenedFocusInside,
      drawerClosedOnEscape,
      drawerRestoredFocus,
      errors,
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
        ${interactScript}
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
        touchAction: string;
        initialMainW: number;
        tvModeBeforeDrag: string;
      }>(`(() => {
        document.querySelector('#layout-inspector-toggle')?.click();
        document.querySelector('#inspector-strict-toggle')?.click();
        document.querySelector('button[data-layout-preset="tv-1080p"]')?.click();
        const tvModeBeforeDrag = document.documentElement.getAttribute('data-layout-mode') || '';
        const range = document.querySelector('#inspector-scale-range');
        window.__scrubberRef = range;
        range?.scrollIntoView({ block: 'center' });
        const rect = range.getBoundingClientRect();
        const initialMainW = document.querySelector('main#main')?.getBoundingClientRect().width || 0;
        return {
          rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
          touchAction: getComputedStyle(range).touchAction,
          initialMainW,
          tvModeBeforeDrag,
        };
      })()`);
      assert.equal(dragPrep.tvModeBeforeDrag, 'tv-10ft', 'TV preset must enter tv-10ft before drag test');
      assert.ok(dragPrep.rect.h >= 40, `Expected >=40px scrubber hit height, got ${dragPrep.rect.h}px`);
      assert.equal(dragPrep.touchAction, 'pan-y', 'Scrubber must set touch-action: pan-y inside scrollable drawer');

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
        label: string;
        val: number;
      }>(`(() => ({
        sameNode: document.querySelector('#inspector-scale-range') === window.__scrubberRef,
        mode: document.documentElement.getAttribute('data-layout-mode') || '',
        strict: document.documentElement.getAttribute('data-layout-strict') || '',
        override: document.documentElement.getAttribute('data-layout-override') || '',
        mainW: Math.round(document.querySelector('main#main')?.getBoundingClientRect().width || 0),
        label: document.querySelector('#inspector-scale-value')?.textContent || '',
        val: Number(document.querySelector('#inspector-scale-range')?.value || '1'),
      }))()`);
      assert.equal(afterLowDrag.sameNode, true, 'Dragging scrubber must preserve exact DOM input node');
      assert.equal(afterLowDrag.strict, 'false', 'Dragging scrubber must unlock strictBinding');
      assert.equal(afterLowDrag.override, 'true', 'Dragging scrubber must activate layout override');
      assert.equal(afterLowDrag.mode, 'mobile-compact', 'Dragging to 10% after TV preset must transition into mobile-compact');
      assert.ok(afterLowDrag.val < 0.2, `Expected scrubber value < 0.2, got ${afterLowDrag.val}`);
      assert.ok(afterLowDrag.mainW < 640, `Expected main#main to visually narrow below 640px, got ${afterLowDrag.mainW}px`);
      assert.ok(afterLowDrag.mainW < dragPrep.initialMainW - 400, `Expected visible container shrink from ${dragPrep.initialMainW}px, got ${afterLowDrag.mainW}px`);

      await dragScrubber(0.1, 0.85);
      const afterHighDrag = await cdp.evalJson<{ mode: string; mainW: number; val: number }>(`(() => ({
        mode: document.documentElement.getAttribute('data-layout-mode') || '',
        mainW: Math.round(document.querySelector('main#main')?.getBoundingClientRect().width || 0),
        val: Number(document.querySelector('#inspector-scale-range')?.value || '0'),
      }))()`);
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
        res.end(buildInteractHarnessHtml('/systems', w, h));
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
      assert.equal(dMetrics.filterSingleRowOnDesktop, true, 'All 7 /systems domain filter pills must fit on 1 single row at 1280px desktop');
      assert.equal(dMetrics.previewImgsAllEager, true, 'System preview card images must all use loading="eager"');
      assert.equal(dMetrics.wtAfterEnd, 'composer', 'Walkthrough tablist must jump to final step on End key');
      assert.equal(dMetrics.wtActivePanel, 'composer', 'Walkthrough panel must switch to composer step');
      assert.equal(dMetrics.perspectiveTabCount, 7, 'Role-Perspective switcher must expose Default + all 6 stakeholder roles');
      assert.equal(dMetrics.perspectiveCollapsedByDefault, true, 'Stakeholder Role Deep Dive must be collapsed by default');
      assert.equal(dMetrics.perspectiveInitialVisibleCount, 1, 'Role-Perspective switcher must display strictly 1 panel at a time');
      assert.equal(dMetrics.perspectiveAfterArrowRight, 'designer', 'Role-Perspective tablist must advance from default to designer on ArrowRight');
      assert.equal(dMetrics.perspectiveAfterEnd, 'researcher', 'Role-Perspective tablist must jump to researcher on End key');
      assert.equal(dMetrics.perspectiveBadgeAfterEnd, 'Academic / CS Researcher', 'Summary role badge must sync on tab selection');
      assert.equal(dMetrics.perspectiveVisibleAfterEnd, 1, 'Role-Perspective switcher must keep only 1 panel visible after switching');
      assert.ok(dMetrics.glossaryTermCount > 0, `Expected auto-annotated <sbc-glossary-term> prose tooltips on /systems, got ${dMetrics.glossaryTermCount}`);
      assert.equal(dMetrics.tourRoleAutoChecked, true, 'Guided Tour must auto-check role step on role perspective switch');
      assert.equal(dMetrics.tourInspectorAutoChecked, true, 'Guided Tour must auto-check inspector step on Shift+D');
      assert.equal(dMetrics.tourSweepAutoChecked, true, 'Guided Tour must auto-check sweep step on Run 0->1 Sweep');
      assert.equal(dMetrics.tourDismissedOnClick, true, 'Guided Tour must hide cleanly on 1-click Hide Tour button');
      assert.equal(dMetrics.inspectorHiddenByDefault, true, 'Layout inspector drawer must stay hidden by default');
      assert.equal(dMetrics.inspectorOpenedByShiftD, true, 'Shift+D must open the Layout & Device Inspector drawer');
      assert.equal(dMetrics.inspectorInertWhenStrictOn, true, 'Viewport controls must be disabled/aria-disabled while Auto: ON');
      assert.equal(dMetrics.inspectorReasonVisibleWhenStrictOn, true, 'Plain-language strict-binding reason must be visible while Auto: ON');
      assert.equal(dMetrics.inspectorEnabledWhenStrictOff, true, 'Viewport controls must enable when switched to Auto: OFF');
      assert.equal(dMetrics.inspectorReasonHiddenWhenStrictOff, true, 'Strict-binding reason must hide when Auto: OFF');
      assert.equal(dMetrics.inspectorLandscapeHeroDensity, 'compact', 'Landscape 667x375 preset must trigger compact heroDensity');
      assert.equal(dMetrics.inspectorAfterRotateMode, 'mobile-compact', 'Rotate button must swap 667x375 -> 375x667 (mobile-compact)');
      assert.equal(dMetrics.inspectorTvMode, 'tv-10ft', 'TV 1080p D-Pad preset must resolve tv-10ft mode');
      assert.ok(dMetrics.inspectorSweepText?.includes('Box Leaks: 0 · PASS'), `Expected 0 leaks in 0->1 sweep, got: ${dMetrics.inspectorSweepText}`);
      assert.equal(dMetrics.inspectorStrictRestored, true, 'Toggling Strict Binding back ON must restore strictBinding=true');
      assert.equal(dMetrics.inspectorClosedOnEscape, true, 'Pressing Escape must close the Layout Inspector drawer');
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
        return document.querySelector('button[data-perspective-tab][aria-selected="true"]')?.getAttribute('data-perspective-tab') ?? null;
      })()`);
      assert.equal(lensSystemsTab, 'researcher', 'Persisted ?lens=researcher must auto-select Academic / CS Researcher on /systems');

      const resetToDefault = await cdp.evalJson<{ systemsTab: string | null; searchAfterReset: string; homeHeroLens: string | null }>(`(() => {
        const disc = document.querySelector('#role-perspectives');
        if (disc instanceof HTMLDetailsElement) disc.open = true;
        const defTab = document.querySelector('button[data-perspective-tab="default"]');
        if (defTab instanceof HTMLElement) defTab.click();
        const systemsTab = document.querySelector('button[data-perspective-tab][aria-selected="true"]')?.getAttribute('data-perspective-tab') ?? null;
        const searchAfterReset = location.search;
        const homeLink = document.querySelector('a[data-route-id="home"]');
        if (homeLink instanceof HTMLElement) homeLink.click();
        const homeHeroLens = document.querySelector('button[data-hero-lens][aria-selected="true"]')?.getAttribute('data-hero-lens') ?? null;
        return { systemsTab, searchAfterReset, homeHeroLens };
      })()`);
      assert.equal(resetToDefault.systemsTab, 'default', 'Selecting Default in persistent role switcher on /systems must activate default tab');
      assert.equal(resetToDefault.searchAfterReset, '', 'Selecting Default must clear ?lens= query parameter');
      assert.equal(resetToDefault.homeHeroLens, 'default', 'Navigating back to / after selecting Default must sync Home hero lens to default');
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
          totalPublishedPackages: 26,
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

      assert.ok(sysMetrics.wtTop < 650, `Expected /systems walkthrough above fold at 1440x900, got top=${sysMetrics.wtTop}px`);
      assert.ok(sysMetrics.wtTop < sysMetrics.diagramTop, 'Expected interactive walkthrough to precede static topology diagram on /systems');
      assert.equal(sysMetrics.hydratedRuleText, '91', 'Expected SVG <tspan data-live-stat="rfc-rules"> to live-sync from ecosystemStore');
      assert.equal(sysMetrics.rfcCardRules, '91', 'Expected Engineering RFCs card rule count to live-sync');
      assert.equal(sysMetrics.rfcCardVer, 'v2.99', 'Expected Engineering RFCs card manifest tag to live-sync');

      await cdp.evalJson(`(() => { document.querySelector('a[data-route-id="packages"]')?.click(); return true; })()`);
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
          navTotal: document.querySelector('.header-nav [data-live-stat="npm-total"]')?.textContent || '',
          shaText: document.querySelector('#rt-sha')?.textContent || '',
          bosCount: document.querySelector('[data-live-stat="bos-pkg-count"]')?.textContent || '',
          azureCardOpacity: azureCard ? getComputedStyle(azureCard).opacity : '0',
        };
      })()`);

      assert.equal(pkgMetrics.kickerGlossaryCount, 0, 'Expected 0 glossary tooltip elements inside .pkg-value kickers');
      assert.equal(pkgMetrics.govVer, '0.99.0', 'Expected hydrated [data-live-pkg-ver] badge on /packages');
      assert.equal(pkgMetrics.navTotal, '26', 'Expected live package count inside nav');
      assert.equal(pkgMetrics.bosCount, '10', 'Expected live @build-once-spa/* count including newly discovered package');
      assert.equal(pkgMetrics.azureCardOpacity, '1', 'Expected dynamically discovered package card at opacity 1');
      assert.ok(pkgMetrics.shaText.includes('cafe1234'), 'Expected provenance SHA text in #rt-sha');

      await cdp.setViewport(390, 844, true);
      await cdp.evalJson(`(() => { document.querySelector('a[data-route-id="home"]')?.click(); return true; })()`);
      await new Promise((resolve) => setTimeout(resolve, 250));
      const mobileMetrics = await cdp.evalJson<{
        summaryHeight: number;
        titleTop: number;
        chipTop: number;
        overflow: number;
        heroRules: string;
        heroTotal: string;
      }>(`(() => {
        const sum = document.querySelector('#role-perspectives summary')?.getBoundingClientRect();
        const title = document.querySelector('.perspective-summary-title')?.getBoundingClientRect();
        const chip = document.querySelector('.perspective-chip-expand')?.getBoundingClientRect();
        return {
          summaryHeight: Math.round(sum?.height ?? 999),
          titleTop: Math.round(title?.top ?? 0),
          chipTop: Math.round(chip?.top ?? 999),
          overflow: document.documentElement.scrollWidth - window.innerWidth,
          heroRules: document.querySelector('#hero-impact-metrics [data-live-stat="rfc-rules"]')?.textContent || '',
          heroTotal: document.querySelector('#hero-impact-metrics [data-live-stat="npm-total"]')?.textContent || '',
        };
      })()`);

      assert.ok(mobileMetrics.summaryHeight <= 56, `Expected 1-row compact role summary at 390px, got ${mobileMetrics.summaryHeight}px`);
      assert.ok(Math.abs(mobileMetrics.titleTop - mobileMetrics.chipTop) <= 12, 'Role title and Click to Expand chip must align on 1 row at 390px');
      assert.ok(mobileMetrics.overflow <= 0, `Expected 0 mobile overflow, got ${mobileMetrics.overflow}px`);
      assert.equal(mobileMetrics.heroRules, '91', 'Expected Overview impact card rule count to live-sync');
      assert.equal(mobileMetrics.heroTotal, '26', 'Expected Overview impact card npm package total to live-sync');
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
        const initialStatus = status?.textContent || '';
        const allTab = tabs[0];
        allTab?.focus();
        allTab?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        const selected = document.querySelector('button[data-filter][aria-selected="true"]');
        const nodeBefore = status?.firstChild;
        if (selected instanceof HTMLElement) selected.click();
        return {
          initialStatus,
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

      assert.equal(systems.initialStatus, 'Showing 10 of 10 systems · All');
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

      const systemsEmpty = await cdp.evalJson<{
        statusText: string;
        visibleCards: number;
        emptyHidden: boolean;
        emptyText: string;
        panelLabelledBy: string | null;
        focusId: string | null;
      }>(`(() => {
        Array.from(document.querySelectorAll('.sys-card')).forEach((card) => card.setAttribute('data-categories', 'none'));
        const tab = document.querySelector('button[data-filter="healthcare"]');
        tab?.focus();
        if (tab instanceof HTMLElement) tab.click();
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

      const impact = await cdp.evalJson<{
        initialStatus: string;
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
        const initialStatus = status?.textContent || '';
        const companyTab = document.querySelector('button[data-company-filter="crunchyroll"]');
        companyTab?.focus();
        if (companyTab instanceof HTMLElement) companyTab.click();
        const selected = document.querySelector('button[data-company-filter][aria-selected="true"]');
        const nodeBefore = status?.firstChild;
        if (selected instanceof HTMLElement) selected.click();
        return {
          initialStatus,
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

      assert.equal(impact.initialStatus, 'Showing 9 of 9 deliverables · All Sony Streaming');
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

      const impactEmpty = await cdp.evalJson<{
        statusText: string;
        visibleCards: number;
        emptyHidden: boolean;
        emptyText: string;
        panelLabelledBy: string | null;
      }>(`(() => {
        Array.from(document.querySelectorAll('.deliv-card')).forEach((card) => card.setAttribute('data-company', 'none'));
        const tab = document.querySelector('button[data-company-filter="funimation"]');
        if (tab instanceof HTMLElement) tab.click();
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
});
