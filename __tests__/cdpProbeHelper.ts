import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Element-level SVG text containment, HTML child containment, and stuck-opacity audit summary. */
export interface BoxContainmentMetrics {
  readonly vw: number;
  readonly sw: number;
  readonly layoutMode: string;
  readonly navChrome: string;
  readonly diagramMode: string;
  readonly layoutStrict: string;
  readonly layoutOverride: string;
  readonly layoutScale: string;
  readonly svgLeaks: ReadonlyArray<string>;
  readonly htmlEscapes: ReadonlyArray<string>;
  readonly stuckOpacityEls: ReadonlyArray<string>;
  readonly brokenImages: ReadonlyArray<string>;
  readonly minHitHeight: number;
}

interface CdpMessage {
  id?: number;
  method?: string;
  error?: { message?: string };
  result?: { result?: { value?: unknown } };
  params?: {
    type?: string;
    args?: Array<{ value?: unknown; description?: string }>;
    exceptionDetails?: { text?: string };
  };
}

/** Shared browser-side JS expression auditing SVG text padding (>=10px), HTML parent containment, and stuck opacity:0 elements. */
export const BOX_CONTAINMENT_AUDIT_EXPR = `(() => {
  const vw = window.innerWidth;
  const sw = document.documentElement.scrollWidth;
  const root = document.documentElement;
  const svgLeaks = [];
  const htmlEscapes = [];
  const stuckOpacityEls = [];

  for (const svg of document.querySelectorAll('svg')) {
    const sr = svg.getBoundingClientRect();
    if (sr.width === 0 || sr.height === 0) continue;
    const rects = Array.from(svg.querySelectorAll('rect'))
      .map((r) => ({ el: r, b: r.getBBox() }))
      .filter((x) => x.b.width > 0 && x.b.height > 0)
      .sort((a, b) => a.b.width * a.b.height - b.b.width * b.b.height);

    for (const t of svg.querySelectorAll('text')) {
      const tb = t.getBBox();
      if (tb.width === 0 || tb.height === 0) continue;
      const box = rects.find(
        (r) =>
          tb.y >= r.b.y - 2 &&
          tb.y + tb.height <= r.b.y + r.b.height + 2 &&
          tb.x >= r.b.x - 8 &&
          tb.x <= r.b.x + r.b.width + 8,
      );
      if (!box) continue;
      const leftPad = Number((tb.x - box.b.x).toFixed(1));
      const rightPad = Number((box.b.x + box.b.width - (tb.x + tb.width)).toFixed(1));
      if (leftPad < 10 || rightPad < 10) {
        svgLeaks.push(
          '"' + (t.textContent || '').trim() + '" leftPad=' + leftPad + 'px rightPad=' + rightPad + 'px',
        );
      }
    }
  }

  for (const el of document.querySelectorAll('header *, main *, footer *, nav.mobile-bottom-bar *')) {
    if (el instanceof SVGElement || el.matches('script, style, .skip-link')) continue;
    if (el.closest('[hidden], .mobile-drawer, .mobile-drawer-backdrop')) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.display === 'inline' || style.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;

    if (r.right > vw + 1.5) {
      htmlEscapes.push(el.tagName + '.' + String(el.className || '').trim() + ' right=' + r.right.toFixed(1) + '>vw=' + vw);
    }

    const parent = el.parentElement;
    if (!parent || parent === document.body || parent === document.documentElement) continue;
    const pStyle = getComputedStyle(parent);
    if (pStyle.display === 'inline' || /auto|scroll|hidden|clip/.test(pStyle.overflowX)) continue;
    const pr = parent.getBoundingClientRect();
    if (pr.width === 0 || pr.height === 0) continue;
    if (r.right > pr.right + 1.5 || r.left < pr.left - 1.5) {
      htmlEscapes.push(
        el.tagName + '.' + String(el.className || '').trim() +
          ' escaped ' + parent.tagName + '.' + String(parent.className || '').trim() +
          ' (dxR=' + (r.right - pr.right).toFixed(1) + 'px, dxL=' + (pr.left - r.left).toFixed(1) + 'px)',
      );
    }
  }

  for (const el of document.querySelectorAll('.reveal, .sys-card, .deliv-card, .tool-card, .pkg-link-card, .guide-card, .prior-card, .arch-diagram-card, .walkthrough-shell')) {
    if (el.hidden || el.closest('[hidden]')) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none') continue;
    if (parseFloat(style.opacity) < 0.99) {
      stuckOpacityEls.push(el.tagName + '.' + String(el.className || '').trim() + ' opacity=' + style.opacity);
    }
  }

  const brokenImages = Array.from(document.querySelectorAll('img'))
    .filter((img) => img.loading !== 'lazy' && (!img.complete || img.naturalWidth === 0))
    .map((img) => img.getAttribute('src') || 'unknown');

  const targets = Array.from(document.querySelectorAll('.icon-btn, .header-nav a, .btn, .filter-btn, .mobile-bottom-bar a'))
    .map((el) => el.getBoundingClientRect().height)
    .filter((h) => h > 0);

  return {
    vw,
    sw,
    layoutMode: root.getAttribute('data-layout-mode') || '',
    navChrome: root.getAttribute('data-nav-chrome') || '',
    diagramMode: root.getAttribute('data-diagram-mode') || '',
    layoutStrict: root.getAttribute('data-layout-strict') || '',
    layoutOverride: root.getAttribute('data-layout-override') || '',
    layoutScale: root.getAttribute('data-layout-scale') || '',
    svgLeaks,
    htmlEscapes,
    stuckOpacityEls,
    brokenImages,
    minHitHeight: targets.length > 0 ? Math.min(...targets) : 40,
  };
})()`;

/** Lightweight persistent headless Chrome CDP session using Node 22 built-in WebSocket. */
export interface CdpSession {
  send(method: string, params?: Record<string, unknown>): Promise<CdpMessage['result']>;
  evalJson<T>(expression: string): Promise<T>;
  setViewport(width: number, height: number, mobile?: boolean): Promise<void>;
  navigate(url: string, waitMs?: number): Promise<void>;
  consumeErrors(): string[];
  close(): Promise<void>;
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Launches a single persistent headless Chromium CDP session for multi-viewport E2E sweeps. */
export async function launchCdpSession(chromePath: string): Promise<CdpSession> {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-cdp-e2e-'));
  const proc = spawn(
    chromePath,
    [
      '--headless=new',
      '--disable-gpu',
      '--disable-crash-reporter',
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--remote-debugging-port=0',
      `--user-data-dir=${userDataDir}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );

  const wsUrl = await new Promise<string>((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chrome CDP startup timeout: ${stderr}`)), 15_000);
    proc.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match?.[1]) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
  });

  const httpBase = wsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
  const targetRes = await fetch(`${httpBase}/json/new?about:blank`, { method: 'PUT' });
  const target = (await targetRes.json()) as { webSocketDebuggerUrl: string };
  const ws = new WebSocket(target.webSocketDebuggerUrl);

  await new Promise<void>((resolve, reject) => {
    ws.addEventListener('open', () => resolve(), { once: true });
    ws.addEventListener('error', () => reject(new Error('CDP WebSocket open failed')), { once: true });
  });

  let nextId = 1;
  const pending = new Map<number, { resolve: (v: CdpMessage['result']) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>();
  const errors: string[] = [];
  const domReadyWaiters: Array<() => void> = [];

  const failAllPending = (reason: string): void => {
    for (const [id, entry] of pending) {
      clearTimeout(entry.timer);
      pending.delete(id);
      entry.reject(new Error(reason));
    }
  };

  ws.addEventListener('close', () => failAllPending('CDP WebSocket closed'));
  ws.addEventListener('error', () => failAllPending('CDP WebSocket error'));

  ws.addEventListener('message', (ev: MessageEvent) => {
    const msg = JSON.parse(String(ev.data)) as CdpMessage;
    if (msg.id && pending.has(msg.id)) {
      const entry = pending.get(msg.id);
      if (entry) clearTimeout(entry.timer);
      pending.delete(msg.id);
      if (msg.error) entry?.reject(new Error(msg.error.message ?? 'CDP error'));
      else entry?.resolve(msg.result);
      return;
    }

    if (msg.method === 'Page.domContentEventFired') {
      domReadyWaiters.splice(0, domReadyWaiters.length).forEach((fn) => fn());
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
      errors.push((msg.params.args ?? []).map((a) => String(a.value ?? a.description ?? '')).join(' '));
    } else if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(msg.params?.exceptionDetails?.text ?? 'uncaught page exception');
    }
  });

  const send = (method: string, params: Record<string, unknown> = {}, timeoutMs = 8000): Promise<CdpMessage['result']> =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`CDP timeout after ${timeoutMs}ms for ${method}`));
      }, timeoutMs);
      pending.set(id, { resolve, reject, timer });
      ws.send(JSON.stringify({ id, method, params }));
    });

  await send('Page.enable');
  await send('Runtime.enable');

  const evalJson = async <T>(expression: string, timeoutMs = 4000): Promise<T> => {
    const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: false }, timeoutMs);
    return res?.result?.value as T;
  };

  return {
    send,
    evalJson,
    setViewport: async (width: number, height: number, mobile = width < 640): Promise<void> => {
      await send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: mobile ? 2 : 1,
        mobile,
      });
      const deadline = Date.now() + 2500;
      while (Date.now() < deadline) {
        const synced = await evalJson<boolean>(
          `(() => {
            if (window.innerWidth !== ${width} || window.innerHeight !== ${height}) return false;
            const root = document.documentElement;
            const strict = root.getAttribute('data-layout-strict') === 'true';
            const stamped = root.style.getPropertyValue('--container-width').trim();
            if (!strict || !stamped) return true;
            if (stamped === '${width}px') return true;
            window.dispatchEvent(new Event('resize'));
            return root.style.getPropertyValue('--container-width').trim() === '${width}px';
          })()`,
          1500,
        ).catch(() => false);
        if (synced) break;
        await sleep(30);
      }
      await sleep(80);
    },
    navigate: async (url: string, waitMs = 6000): Promise<void> => {
      const targetUrl = new URL(url);
      domReadyWaiters.splice(0, domReadyWaiters.length).forEach((fn) => fn());
      const domReady = new Promise<void>((resolve) => {
        const t = setTimeout(resolve, 4000);
        t.unref();
        domReadyWaiters.push(() => {
          clearTimeout(t);
          resolve();
        });
      });

      await evalJson("document.documentElement.removeAttribute('data-layout-mode')", 1500).catch(() => {});
      await send('Page.navigate', { url });
      await domReady;

      const expectedPath = JSON.stringify(targetUrl.pathname);
      const expectedSearch = JSON.stringify(targetUrl.search);
      const deadline = Date.now() + Math.max(waitMs, 6000);
      while (Date.now() < deadline) {
        const hydrated = await evalJson<boolean>(
          `location.pathname === ${expectedPath} && location.search === ${expectedSearch} && Boolean(document.documentElement.getAttribute('data-layout-mode')) && Boolean(document.querySelector('main#main'))`,
          2000,
        ).catch(() => false);
        if (hydrated) break;
        await sleep(50);
      }
      await sleep(80);
    },
    consumeErrors: () => errors.splice(0, errors.length),
    close: async () => {
      domReadyWaiters.splice(0, domReadyWaiters.length).forEach((fn) => fn());
      await send('Browser.close', {}, 1500).catch(() => {});
      failAllPending('CDP session closed');
      ws.close();
      proc.stderr?.destroy();
      proc.kill('SIGKILL');
      proc.unref();

      try {
        fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 100 });
      } catch (cleanupErr: unknown) {
        const msg = cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr);
        console.warn(`[cdpProbeHelper] non-fatal temp profile cleanup warning: ${msg}`);
      }
    },
  };
}
