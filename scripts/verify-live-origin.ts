/**
 * Post-deploy live origin regression gate for Portfolio (RFC-001 Section 10.12).
 * Verifies version.json SHA freshness, zero console/page/404 errors, and element-level SVG + HTML box containment.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LIVE_BOX_AUDIT_EXPR,
  LiveOriginNetworkTracker,
  VERIFY_ORIGIN_CONFIG,
  appendRouteAuditFailures,
  findChromeBinary,
  launchChromeWithRetry,
  parseCdpMessage,
  parseRouteAuditResult,
  parseTargetWsUrl,
  removeProfileDir,
  resolveExternalMetadataFailures,
  waitForVersionManifest,
  type ExternalMetadataOutcome,
  type RouteAuditResult,
} from './live-origin/index.ts';

/** Structured live-origin headless Chromium smoke verification summary. */
export interface LiveSmokeSummary {
  ok: boolean; desktop: RouteAuditResult | undefined; mobileOverflow: number;
  externalMetadata: ExternalMetadataOutcome[]; failures: string[];
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Evaluates desktop link floor, console/page errors, and HTTP >=400 failures into `failures`. */
export function collectGlobalSmokeFailures(
  failures: string[],
  desktop: RouteAuditResult | undefined,
  consoleErrors: readonly string[],
  pageErrors: readonly string[],
  hardFailures: readonly string[],
): void {
  if (desktop && desktop.navLinks < 3) failures.push(`Expected >=3 nav links, got ${desktop.navLinks}`);
  if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(' | ')}`);
  if (pageErrors.length) failures.push(`Page errors: ${pageErrors.join(' | ')}`);
  if (hardFailures.length) failures.push(`HTTP >=400 assets: ${hardFailures.join(', ')}`);
}

async function runChromeSmoke(): Promise<LiveSmokeSummary> {
  const cfg = VERIFY_ORIGIN_CONFIG;
  const { proc, wsUrl, userDataDir } = await launchChromeWithRetry({
    chromeBin: findChromeBinary(),
    timeoutMs: cfg.chromeStartupTimeoutMs,
    attempts: cfg.chromeStartupAttempts,
    retryDelayMs: cfg.chromeStartupRetryDelayMs,
    onAttemptFailed: (attempt, error) => {
      console.warn(`[verify-live-origin] Chrome attempt ${attempt}/${cfg.chromeStartupAttempts} failed: ${error.message}`);
    },
  });

  try {
    const httpBase = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
    const targetWsUrl = parseTargetWsUrl(await (await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' })).json());
    const ws = new WebSocket(targetWsUrl);
    await new Promise<void>((resolve, reject) => {
      ws.addEventListener('open', () => resolve(), { once: true });
      ws.addEventListener('error', () => reject(new Error('CDP WebSocket open failed')), { once: true });
    });

    let nextId = 1;
    const pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const tracker = new LiveOriginNetworkTracker(cfg.targetUrl);

    ws.addEventListener('message', (ev: MessageEvent) => {
      const msg = parseCdpMessage(String(ev.data));
      if (msg.id && pending.has(msg.id)) {
        const entry = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.errorMessage) entry?.reject(new Error(msg.errorMessage));
        else entry?.resolve(msg.resultValue);
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.consoleType === 'error') {
        consoleErrors.push(msg.consoleText ?? '');
      } else if (msg.method === 'Runtime.exceptionThrown') {
        pageErrors.push(msg.exceptionText ?? 'uncaught exception');
      } else if (msg.method === 'Network.requestWillBeSent') {
        tracker.recordRequest(msg.requestId, msg.requestMethod);
      } else if (msg.method === 'Network.responseReceived') {
        tracker.recordResponse(msg.requestId, msg.responseStatus, msg.responseUrl, msg.responseType);
      }
    });

    const send = (method: string, params: Record<string, unknown> = {}): Promise<unknown> =>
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
        await send('Page.navigate', { url: cfg.targetUrl });
        await sleep(2500);
      } else {
        const navExpr = `(() => { const a = document.querySelector('a[data-route-id="${relRoute}"]'); if (!a) return false; a.click(); return true; })()`;
        if (!(await send('Runtime.evaluate', { expression: navExpr, returnByValue: true }))) {
          failures.push(`/${relRoute} SPA nav link missing`);
        }
        await sleep(900);
      }

      const res = parseRouteAuditResult(await send('Runtime.evaluate', { expression: LIVE_BOX_AUDIT_EXPR, returnByValue: true }));
      if (relRoute === '') desktop = res;
      appendRouteAuditFailures(failures, relRoute, 'desktop', res);

      await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
      await sleep(350);

      const mRes = parseRouteAuditResult(await send('Runtime.evaluate', { expression: LIVE_BOX_AUDIT_EXPR, returnByValue: true }));
      mobileOverflow = Math.max(mobileOverflow, mRes?.overflow ?? 0);
      appendRouteAuditFailures(failures, relRoute, 'mobile', mRes);
    }

    ws.close();

    const externalMetadata = await resolveExternalMetadataFailures(tracker, failures);
    collectGlobalSmokeFailures(failures, desktop, consoleErrors, pageErrors, tracker.hardFailures);
    return { ok: failures.length === 0, desktop, mobileOverflow, externalMetadata, failures };
  } finally {
    proc.stderr?.destroy();
    proc.kill('SIGKILL');
    proc.unref();
    removeProfileDir(userDataDir);
  }
}

const isDirectRun = Boolean(process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url));
if (isDirectRun) {
  const manifest = await waitForVersionManifest();
  const smoke = await runChromeSmoke();
  console.log(JSON.stringify({ ok: smoke.ok, targetUrl: VERIFY_ORIGIN_CONFIG.targetUrl, manifest, smoke }, null, 2));
  if (!smoke.ok) process.exit(1);
}
