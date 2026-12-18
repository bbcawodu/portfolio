#!/usr/bin/env node
/**
 * Post-deploy live origin regression gate for Portfolio (RFC-001 Section 10.12).
 * Verifies canonical version.json SHA parity (with CDN propagation polling) and
 * headless Chrome CDP smoke (`0` console/page/HTTP>=400 errors, `0px` overflow).
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function argValue(flag, fallback = '') {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : fallback;
}

const TARGET_URL = argValue('--url', 'https://bbcawodu.github.io/portfolio/').replace(/\/?$/, '/');
const EXPECTED_SHA = argValue('--expected-sha', '');
const RETRIES = Number(argValue('--retry-attempts', '12'));
const RETRY_DELAY_MS = Number(argValue('--retry-delay-ms', '5000'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function findChrome() {
  const paths = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);
  for (const p of paths) if (fs.existsSync(p)) return p;
  throw new Error('No Chrome/Chromium binary found for post-deploy regression');
}

async function waitForVersionManifest() {
  let lastError = 'version.json not checked';
  for (let i = 1; i <= RETRIES; i += 1) {
    try {
      const res = await fetch(`${TARGET_URL}version.json`, { cache: 'no-store' });
      if (res.status === 200) {
        const json = await res.json();
        const sha = String(json.commitSha || '');
        if (!EXPECTED_SHA || sha.toLowerCase().startsWith(EXPECTED_SHA.slice(0, 8).toLowerCase())) {
          return json;
        }
        lastError = `SHA mismatch (attempt ${i}/${RETRIES}): expected ${EXPECTED_SHA.slice(0, 8)}, got ${sha.slice(0, 8)}`;
      } else {
        lastError = `HTTP ${res.status} (attempt ${i}/${RETRIES})`;
      }
    } catch (err) {
      lastError = `${err instanceof Error ? err.message : String(err)} (attempt ${i}/${RETRIES})`;
    }
    if (i < RETRIES) await sleep(RETRY_DELAY_MS);
  }
  throw new Error(`version.json check failed: ${lastError}`);
}

async function runChromeSmoke() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-live-reg-'));
  const proc = spawn(
    findChrome(),
    ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage', '--remote-debugging-port=0', `--user-data-dir=${userDataDir}`, 'about:blank'],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  try {
    const wsUrl = await new Promise((resolve, reject) => {
      let stderr = '';
      const timer = setTimeout(() => reject(new Error(`Chrome startup timeout: ${stderr}`)), 15000);
      proc.stderr.on('data', (c) => {
        stderr += c.toString();
        const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
        if (m) {
          clearTimeout(timer);
          resolve(m[1]);
        }
      });
    });

    const httpBase = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
    const target = await (await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' })).json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((resolve, reject) => {
      ws.addEventListener('open', resolve, { once: true });
      ws.addEventListener('error', reject, { once: true });
    });

    let nextId = 1;
    const pending = new Map();
    const consoleErrors = [];
    const pageErrors = [];
    const failedAssets = [];

    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const { resolve, reject } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        consoleErrors.push((msg.params.args ?? []).map((a) => a.value ?? a.description ?? '').join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.params?.exceptionDetails?.text || 'uncaught exception');
      } else if (msg.method === 'Network.responseReceived' && msg.params?.response?.status >= 400) {
        const url = String(msg.params.response.url || '');
        if (!(msg.params.response.status === 404 && /\/favicon\.ico(?:$|\?)/i.test(url))) {
          failedAssets.push(`${msg.params.response.status} ${url}`);
        }
      }
    });

    const send = (method, params = {}) =>
      new Promise((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve, reject });
        ws.send(JSON.stringify({ id, method, params }));
      });

    await send('Page.enable');
    await send('Runtime.enable');
    await send('Network.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: TARGET_URL });
    await sleep(3000);

    const desktopEval = await send('Runtime.evaluate', {
      expression: `({ len: (document.body?.innerText || '').trim().length, overflow: Math.max(0, document.documentElement.scrollWidth - window.innerWidth), navLinks: document.querySelectorAll('nav a, header a').length })`,
      returnByValue: true,
    });
    const desktop = desktopEval.result?.value;

    await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
    await sleep(400);
    const mobileEval = await send('Runtime.evaluate', {
      expression: `Math.max(0, document.documentElement.scrollWidth - window.innerWidth)`,
      returnByValue: true,
    });
    const mobileOverflow = Number(mobileEval.result?.value ?? 0);
    ws.close();

    const failures = [];
    if (!desktop || desktop.len < 100) failures.push(`DOM under-hydrated (len=${desktop?.len ?? 0})`);
    if (desktop && desktop.overflow > 1) failures.push(`Desktop overflow ${desktop.overflow}px`);
    if (mobileOverflow > 1) failures.push(`Mobile overflow ${mobileOverflow}px`);
    if (desktop && desktop.navLinks < 3) failures.push(`Expected >=3 nav links, got ${desktop.navLinks}`);
    if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(' | ')}`);
    if (pageErrors.length) failures.push(`Page errors: ${pageErrors.join(' | ')}`);
    if (failedAssets.length) failures.push(`HTTP >=400 assets: ${failedAssets.join(', ')}`);

    return { ok: failures.length === 0, desktop, mobileOverflow, failures };
  } finally {
    try { proc.kill('SIGKILL'); } catch { /* ignore */ }
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

const manifest = await waitForVersionManifest();
const smoke = await runChromeSmoke();
console.log(JSON.stringify({ ok: smoke.ok, targetUrl: TARGET_URL, manifest, smoke }, null, 2));
if (!smoke.ok) process.exit(1);
