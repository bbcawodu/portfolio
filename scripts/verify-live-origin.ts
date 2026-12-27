/**
 * Post-deploy live origin regression gate for Portfolio (RFC-001 Section 10.12).
 * Verifies version.json SHA freshness, zero console/page/404 errors, and element-level SVG + HTML box containment.
 */
import fs from 'node:fs';
import { PORTFOLIO_UPSTREAM_DEFAULTS } from '../src/config/index.ts';

import { launchChromeWithRetry, removeProfileDir } from './chromeStartup.ts';
import { LIVE_BOX_AUDIT_EXPR } from './liveOriginBoxAuditExpr.ts';
import { LiveOriginNetworkTracker, type ExternalMetadataOutcome } from './liveOriginNetworkTracker.ts';

interface LiveVersionManifest { releaseId?: string; commitSha?: string; }
interface RouteAuditResult { len: number; overflow: number; navLinks: number; svgLeaks: string[]; htmlEscapes: string[]; stuckOpacity: string[]; }
interface LiveSmokeSummary { ok: boolean; desktop: RouteAuditResult | undefined; mobileOverflow: number; externalMetadata: ExternalMetadataOutcome[]; failures: string[]; }
interface CdpMessage {
  id?: number;
  method?: string;
  error?: { message?: string };
  result?: { result?: { value?: unknown } };
  params?: {
    type?: string;
    args?: Array<{ value?: unknown; description?: string }>;
    exceptionDetails?: { text?: string };
    requestId?: string;
    request?: { url?: string; method?: string };
    response?: { status?: number; url?: string };
  };
}

function argValue(flag: string, fallback = ''): string {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? (process.argv[idx + 1] ?? fallback) : fallback;
}

function numericArg(flag: string, fallback: number, min: number): number {
  const parsed = Number(argValue(flag, String(fallback)));
  return Number.isFinite(parsed) && parsed >= min ? Math.floor(parsed) : fallback;
}

const TARGET_URL = argValue('--url', PORTFOLIO_UPSTREAM_DEFAULTS.canonicalSiteUrl).replace(/\/?$/, '/');
const EXPECTED_SHA = argValue('--expected-sha', '');
const RETRIES = Number(argValue('--retry-attempts', '12'));
const RETRY_DELAY_MS = Number(argValue('--retry-delay-ms', '5000'));
const CHROME_STARTUP_TIMEOUT_MS = numericArg('--chrome-startup-timeout-ms', 30000, 1000);
const CHROME_STARTUP_ATTEMPTS = numericArg('--chrome-startup-attempts', 3, 1);
const CHROME_STARTUP_RETRY_DELAY_MS = numericArg('--chrome-startup-retry-delay-ms', 1500, 0);
const EXTERNAL_METADATA_RETRIES = numericArg('--external-metadata-retries', 3, 0);
const EXTERNAL_METADATA_RETRY_BASE_MS = numericArg('--external-metadata-retry-base-ms', 500, 0);
const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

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
  const { proc, wsUrl, userDataDir } = await launchChromeWithRetry({
    chromeBin: findChrome(),
    timeoutMs: CHROME_STARTUP_TIMEOUT_MS,
    attempts: CHROME_STARTUP_ATTEMPTS,
    retryDelayMs: CHROME_STARTUP_RETRY_DELAY_MS,
    onAttemptFailed: (attempt, error) => {
      console.warn(
        `[verify-live-origin] Chrome startup attempt ${attempt}/${CHROME_STARTUP_ATTEMPTS} failed: ${error.message}`,
      );
    },
  });

  try {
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
    const tracker = new LiveOriginNetworkTracker(TARGET_URL);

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
      } else if (msg.method === 'Network.requestWillBeSent') {
        tracker.recordRequest(msg.params?.requestId, msg.params?.request?.method);
      } else if (msg.method === 'Network.responseReceived') {
        tracker.recordResponse(
          msg.params?.requestId,
          msg.params?.response?.status,
          msg.params?.response?.url,
          msg.params?.type,
        );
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

    const externalMetadata = await tracker.resolveExternalMetadata({
      maxRetries: EXTERNAL_METADATA_RETRIES,
      baseDelayMs: EXTERNAL_METADATA_RETRY_BASE_MS,
      onRetry: (event) => {
        console.warn(
          `[verify-live-origin] retrying external metadata ${event.method} ${event.url} (attempt ${event.attempt}/${event.maxRetries}, wait ${event.delayMs}ms after ${event.previousError ?? `HTTP ${event.previousStatus ?? 'error'}`})`,
        );
      },
    });
    for (const outcome of externalMetadata) {
      if (outcome.recovered) {
        console.warn(
          `[verify-live-origin] external metadata recovered after ${outcome.retries} GET retr${outcome.retries === 1 ? 'y' : 'ies'}: ${outcome.initialStatus} -> ${outcome.lastStatus} ${outcome.url}`,
        );
      } else {
        failures.push(
          `External metadata failure (${outcome.failureReason ?? 'retries exhausted'}): ${outcome.initialStatus} ${outcome.method} ${outcome.url}`,
        );
      }
    }

    if (desktop && desktop.navLinks < 3) failures.push(`Expected >=3 nav links, got ${desktop.navLinks}`);
    if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(' | ')}`);
    if (pageErrors.length) failures.push(`Page errors: ${pageErrors.join(' | ')}`);
    if (tracker.hardFailures.length) failures.push(`HTTP >=400 assets: ${tracker.hardFailures.join(', ')}`);

    return { ok: failures.length === 0, desktop, mobileOverflow, externalMetadata, failures };
  } finally {
    proc.stderr?.destroy();
    proc.kill('SIGKILL');
    proc.unref();
    removeProfileDir(userDataDir);
  }
}

const manifest = await waitForVersionManifest();
const smoke = await runChromeSmoke();
console.log(JSON.stringify({ ok: smoke.ok, targetUrl: TARGET_URL, manifest, smoke }, null, 2));
if (!smoke.ok) process.exit(1);
