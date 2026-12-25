/**
 * Hardened headless Chrome startup for post-deploy live-origin verification.
 * Retries launch on startup timeout/early exit and strips noisy dbus diagnostics
 * from failure messages while preserving actionable stderr lines.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/** Options controlling retry and timeout behavior for headless Chrome startup. */
export interface ChromeStartupOptions {
  readonly chromeBin: string;
  readonly timeoutMs: number;
  readonly attempts: number;
  readonly retryDelayMs: number;
  readonly spawnImpl?: typeof spawn;
  readonly onAttemptFailed?: (attempt: number, error: Error) => void;
}

/** Live Chrome process, DevTools WebSocket URL, and temporary profile directory. */
export interface ChromeStartupSession {
  readonly proc: ChildProcess;
  readonly wsUrl: string;
  readonly userDataDir: string;
}

const RETRYABLE_NOISE = /(?:dbus|Failed to connect to the bus|DevTools listening)/i;

/** Filters noisy dbus/devtools stderr lines into a compact diagnostic tail. */
export function formatChromeStderr(stderr: string): string {
  const lines = stderr
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !RETRYABLE_NOISE.test(line));
  const tail = lines.slice(-8).join(' | ').slice(-600);
  return tail ? ` | stderr: ${tail}` : '';
}

/** Removes a temporary Chrome profile directory, warning instead of failing verification. */
export function removeProfileDir(userDataDir: string): void {
  try {
    fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 100 });
  } catch (cleanupErr: unknown) {
    const msg = cleanupErr instanceof Error ? cleanupErr.message : String(cleanupErr);
    console.warn(`[verify-live-origin] non-fatal temp profile cleanup warning: ${msg}`);
  }
}

/** Waits for Chrome to print its DevTools WebSocket endpoint, rejecting on timeout/exit. */
export function waitForChromeDevTools(proc: ChildProcess, timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let stderr = '';
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = (): void => {
      if (timer !== undefined) clearTimeout(timer);
      proc.stderr?.off('data', onData);
      proc.off('exit', onExit);
      proc.off('error', onError);
    };

    const fail = (message: string): void => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(message));
    };

    const succeed = (wsUrl: string): void => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(wsUrl);
    };

    const onData = (chunk: Buffer): void => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match?.[1]) succeed(match[1]);
    };

    const onExit = (code: number | null, signal: NodeJS.Signals | null): void => {
      fail(
        `Chrome exited before DevTools was ready (code=${code ?? 'null'}, signal=${signal ?? 'null'})${formatChromeStderr(stderr)}`,
      );
    };

    const onError = (err: Error): void => {
      fail(`Failed to spawn Chrome: ${err.message}`);
    };

    timer = setTimeout(
      () => fail(`Chrome startup timeout after ${timeoutMs}ms${formatChromeStderr(stderr)}`),
      timeoutMs,
    );
    proc.stderr?.on('data', onData);
    proc.once('exit', onExit);
    proc.once('error', onError);
  });
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** Launches headless Chrome with bounded retries and fresh per-attempt profile directories. */
export async function launchChromeWithRetry(options: ChromeStartupOptions): Promise<ChromeStartupSession> {
  const spawnImpl = options.spawnImpl ?? spawn;
  const attempts = Math.max(1, options.attempts);
  let lastError: Error | undefined;

  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-live-reg-'));
    const proc = spawnImpl(
      options.chromeBin,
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

    try {
      const wsUrl = await waitForChromeDevTools(proc, options.timeoutMs);
      return { proc, wsUrl, userDataDir };
    } catch (err: unknown) {
      lastError = err instanceof Error ? err : new Error(String(err));
      proc.kill('SIGKILL');
      proc.stderr?.destroy();
      proc.unref();

      removeProfileDir(userDataDir);
      options.onAttemptFailed?.(attempt, lastError);
      if (attempt < attempts) await sleep(options.retryDelayMs);
    }
  }

  throw new Error(
    `Chrome failed to start after ${attempts} attempt(s): ${lastError?.message ?? 'unknown error'}`,
  );
}
