/**
 * Post-deploy live origin regression gate for Portfolio (RFC-001 Section 10.12).
 * Verifies version.json SHA freshness, zero console/page/404 errors, and element-level SVG + HTML box containment.
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

interface LiveVersionManifest { releaseId?: string; commitSha?: string; }
interface RouteAuditResult { len: number; overflow: number; navLinks: number; svgLeaks: string[]; htmlEscapes: string[]; stuckOpacity: string[]; }
interface LiveSmokeSummary { ok: boolean; desktop: RouteAuditResult | undefined; mobileOverflow: number; failures: string[]; }
interface CdpMessage {
  id?: number;
  method?: string;
  error?: { message?: string };
  result?: { result?: { value?: unknown } };
  params?: { type?: string; args?: Array<{ value?: unknown; description?: string }>; exceptionDetails?: { text?: string }; response?: { status?: number; url?: string } };
}

function isGitHubPagesSpaFallbackDoc(status: number, resourceType: string, url: string): boolean {
  if (status !== 404 || resourceType !== 'Document') return false;
  const cleanUrl = url.split('?')[0]?.split('#')[0] ?? '';
  if (!cleanUrl || cleanUrl === TARGET_URL || `${cleanUrl}/` === TARGET_URL) return false;
  return !/\.[a-z0-9]{2,5}$/i.test(cleanUrl);
}

function argValue(flag: string, fallback = ''): string {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? (process.argv[idx + 1] ?? fallback) : fallback;
}

const TARGET_URL = argValue('--url', 'https://bbcawodu.github.io/portfolio/').replace(/\/?$/, '/');
const EXPECTED_SHA = argValue('--expected-sha', '');
const RETRIES = Number(argValue('--retry-attempts', '12'));
const RETRY_DELAY_MS = Number(argValue('--retry-delay-ms', '5000'));
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

const LIVE_BOX_AUDIT_EXPR = `(() => {
  const vw = window.innerWidth;
  const svgLeaks = [];
  const htmlEscapes = [];
  const stuckOpacity = [];
  for (const svg of document.querySelectorAll('svg')) {
    const sr = svg.getBoundingClientRect();
    if (sr.width === 0 || sr.height === 0) continue;
    const rects = Array.from(svg.querySelectorAll('rect'))
      .map((r) => r.getBBox()).filter((b) => b.width > 0 && b.height > 0)
      .sort((a, b) => a.width * a.height - b.width * b.height);
    for (const t of svg.querySelectorAll('text')) {
      const tb = t.getBBox();
      if (tb.width === 0 || tb.height === 0) continue;
      const box = rects.find((b) => tb.y >= b.y - 2 && tb.y + tb.height <= b.y + b.height + 2 && tb.x >= b.x - 8 && tb.x <= b.x + b.width + 8);
      if (!box) continue;
      const lp = tb.x - box.x;
      const rp = box.x + box.width - (tb.x + tb.width);
      if (lp < 10 || rp < 10) svgLeaks.push((t.textContent || '').trim() + ' (lp=' + lp.toFixed(1) + ',rp=' + rp.toFixed(1) + ')');
    }
  }
  for (const el of document.querySelectorAll('header *, main *, footer *, nav.mobile-bottom-bar *')) {
    if (el instanceof SVGElement || el.matches('script, style, .skip-link') || el.closest('[hidden], .mobile-drawer, .mobile-drawer-backdrop')) continue;
    const st = getComputedStyle(el);
    if (st.display === 'none' || st.display === 'inline' || st.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    if (r.right > vw + 1.5) htmlEscapes.push(el.tagName + '.' + String(el.className || '').trim() + '>vw');
    const p = el.parentElement;
    if (!p || p === document.body || p === document.documentElement) continue;
    const pst = getComputedStyle(p);
    if (pst.display === 'inline' || /auto|scroll|hidden|clip/.test(pst.overflowX)) continue;
    const pr = p.getBoundingClientRect();
    if (pr.width > 0 && (r.right > pr.right + 1.5 || r.left < pr.left - 1.5)) htmlEscapes.push(el.tagName + '.' + String(el.className || '').trim() + ' escaped ' + p.tagName);
  }
  for (const el of document.querySelectorAll('.reveal, .sys-card, .deliv-card')) {
    if (el.hidden || el.closest('[hidden]')) continue;
    const st = getComputedStyle(el);
    if (st.display !== 'none' && parseFloat(st.opacity) < 0.99) stuckOpacity.push(el.tagName + '.' + String(el.className || '').trim());
  }
  return {
    len: (document.body?.innerText || '').trim().length,
    overflow: Math.max(0, document.documentElement.scrollWidth - vw),
    navLinks: document.querySelectorAll('nav a, header a').length,
    svgLeaks, htmlEscapes, stuckOpacity,
  };
})()`;

function findChrome(): string {
  const paths = [
    process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter((p): p is string => Boolean(p));

  for (const p of paths) if (fs.existsSync(p)) return p;
  throw new Error('No Chrome/Chromium binary found for post-deploy regression');
}

async function waitForVersionManifest(): Promise<LiveVersionManifest> {
  let lastError = 'version.json not checked';

  for (let i = 1; i <= RETRIES; i += 1) {
    try {
      const res = await fetch(`${TARGET_URL}version.json`, { cache: 'no-store' });
      if (res.status === 200) {
        const json = (await res.json()) as LiveVersionManifest;
        const sha = String(json.commitSha ?? '');
        if (!EXPECTED_SHA || sha.toLowerCase().startsWith(EXPECTED_SHA.slice(0, 8).toLowerCase())) return json;
        lastError = `SHA mismatch (${i}/${RETRIES}): expected ${EXPECTED_SHA.slice(0, 8)}, got ${sha.slice(0, 8)}`;
      } else {
        lastError = `HTTP ${res.status} (${i}/${RETRIES})`;
      }
    } catch (err: unknown) {
      lastError = `${err instanceof Error ? err.message : String(err)} (${i}/${RETRIES})`;
    }
    if (i < RETRIES) await sleep(RETRY_DELAY_MS);
  }

  throw new Error(`version.json check failed: ${lastError}`);
}

async function runChromeSmoke(): Promise<LiveSmokeSummary> {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-live-reg-'));
  const proc = spawn(
    findChrome(),
    ['--headless=new', '--disable-gpu', '--disable-crash-reporter', '--no-sandbox', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  try {
    const wsUrl = await new Promise<string>((resolve, reject) => {
      let stderr = '';
      const timer = setTimeout(() => reject(new Error(`Chrome startup timeout: ${stderr}`)), 15000);
      proc.stderr.on('data', (chunk: Buffer) => {
        stderr += chunk.toString();
        const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (match?.[1]) { clearTimeout(timer); resolve(match[1]); }
      });
    });

    const httpBase = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
    const target = (await (await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' })).json()) as { webSocketDebuggerUrl: string };
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener('open', () => resolve(), { once: true });
      ws.addEventListener('error', () => reject(new Error('CDP WebSocket open failed')), { once: true });
    });

    let nextId = 1;
    const pending = new Map<number, { resolve: (v: CdpMessage['result']) => void; reject: (e: Error) => void }>();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const failedAssets: string[] = [];

    ws.addEventListener('message', (ev: MessageEvent) => {
      const msg = JSON.parse(String(ev.data)) as CdpMessage;
      if (msg.id && pending.has(msg.id)) {
        const entry = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) entry?.reject(new Error(msg.error.message ?? 'CDP error'));
        else entry?.resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        consoleErrors.push((msg.params.args ?? []).map((a) => String(a.value ?? a.description ?? '')).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params?.exceptionDetails?.text ?? 'uncaught exception');
      } else if (msg.method === 'Network.responseReceived' && (msg.params?.response?.status ?? 0) >= 400) {
        const status = msg.params?.response?.status ?? 0;
        const url = String(msg.params?.response?.url ?? '');
        const resourceType = String(msg.params?.type ?? '');
        const isIgnorableFavicon = status === 404 && /\/favicon\.ico(?:$|\?)/i.test(url);
        if (!isIgnorableFavicon && !isGitHubPagesSpaFallbackDoc(status, resourceType, url)) {
          failedAssets.push(`${status} ${url}`);
        }
      }
    });

    const send = (method: string, params: Record<string, unknown> = {}): Promise<CdpMessage['result']> =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');

    const failures: string[] = [];
    let desktop: RouteAuditResult | undefined;
    let mobileOverflow = 0;

    for (const relRoute of ['', 'impact', 'systems']) {
      await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
      if (relRoute === '') {
        await send('Page.navigate', { url: TARGET_URL });
        await sleep(2500);
      } else {
        const navExpr = `(() => { const a = document.querySelector('a[data-route-id="${relRoute}"]'); if (!a) return false; a.click(); return true; })()`;
        const clicked = (await send('Runtime.evaluate', { expression: navExpr, returnByValue: true }))?.result?.value;
        if (!clicked) failures.push(`/${relRoute} SPA nav link missing`);
        await sleep(900);
      }

      const dEval = await send('Runtime.evaluate', { expression: LIVE_BOX_AUDIT_EXPR, returnByValue: true });
      const res = dEval?.result?.value as RouteAuditResult | undefined;
      if (relRoute === '') desktop = res;

      if (!res || res.len < 100) failures.push(`/${relRoute} DOM under-hydrated (len=${res?.len ?? 0})`);
      if (res && res.overflow > 1) failures.push(`/${relRoute} desktop overflow ${res.overflow}px`);
      if (res?.svgLeaks.length) failures.push(`/${relRoute} desktop SVG leaks: ${res.svgLeaks.join('; ')}`);
      if (res?.htmlEscapes.length) failures.push(`/${relRoute} desktop HTML escapes: ${res.htmlEscapes.join('; ')}`);
      if (res?.stuckOpacity.length) failures.push(`/${relRoute} desktop stuck opacity: ${res.stuckOpacity.join('; ')}`);

      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(350);

      const mEval = await send('Runtime.evaluate', { expression: LIVE_BOX_AUDIT_EXPR, returnByValue: true });
      const mRes = mEval?.result?.value as RouteAuditResult | undefined;
      mobileOverflow = Math.max(mobileOverflow, mRes?.overflow ?? 0);

      if (mRes && mRes.overflow > 1) failures.push(`/${relRoute} mobile overflow ${mRes.overflow}px`);
      if (mRes?.htmlEscapes.length) failures.push(`/${relRoute} mobile HTML escapes: ${mRes.htmlEscapes.join('; ')}`);
      if (mRes?.stuckOpacity.length) failures.push(`/${relRoute} mobile stuck opacity: ${mRes.stuckOpacity.join('; ')}`);
    }

    ws.close();
    if (desktop && desktop.navLinks < 3) failures.push(`Expected >=3 nav links, got ${desktop.navLinks}`);
    if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(' | ')}`);
    if (pageErrors.length) failures.push(`Page errors: ${pageErrors.join(' | ')}`);
    if (failedAssets.length) failures.push(`HTTP >=400 assets: ${failedAssets.join(', ')}`);

    return { ok: failures.length === 0, desktop, mobileOverflow, failures };
  } finally {
    proc.stderr?.destroy();
    proc.kill('SIGKILL');
    proc.unref();

    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 100 });
    } catch (cleanupErr: unknown) {
      const msg = cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr);
      console.warn(`[verify-live-origin] non-fatal temp profile cleanup warning: ${msg}`);
    }
  }
}

const manifest = await waitForVersionManifest();
const smoke = await runChromeSmoke();
console.log(JSON.stringify({ ok: smoke.ok, targetUrl: TARGET_URL, manifest, smoke }, null, 2));
if (!smoke.ok) process.exit(1);
