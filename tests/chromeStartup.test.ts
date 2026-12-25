import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  formatChromeStderr,
  launchChromeWithRetry,
  removeProfileDir,
} from '../scripts/chromeStartup.ts';

function makeFakeChrome(script: string): { dir: string; bin: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-fake-chrome-'));
  const bin = path.join(dir, 'fake-chrome.mjs');
  fs.writeFileSync(bin, `#!/usr/bin/env node\n${script}`, { mode: 0o755 });
  return { dir, bin };
}

describe('portfolio live Chrome startup hardening', () => {
  it('filters dbus/devtools noise from stderr diagnostics', () => {
    const formatted = formatChromeStderr(
      'dbus[123]: Failed to connect to the bus\nDevTools listening on ws://127.0.0.1:9222/devtools/browser/x\nFATAL: real startup failure\n',
    );
    assert.match(formatted, /FATAL: real startup failure/);
    assert.doesNotMatch(formatted, /Failed to connect to the bus/);
    assert.doesNotMatch(formatted, /DevTools listening/);
  });

  it('retries failed startup with a fresh profile and succeeds on a later attempt', async () => {
    const stateFile = path.join(os.tmpdir(), `portfolio-chrome-attempts-${process.pid}-${Date.now()}.txt`);
    const { dir, bin } = makeFakeChrome(`
      import fs from 'node:fs';
      const stateFile = ${JSON.stringify(stateFile)};
      let count = 0;
      try { count = Number(fs.readFileSync(stateFile, 'utf8')) || 0; } catch {}
      fs.writeFileSync(stateFile, String(count + 1));
      console.error('dbus: Failed to connect to the bus');
      if (count === 0) {
        console.error('transient startup failure');
        process.exit(1);
      }
      console.error('DevTools listening on ws://127.0.0.1:9222/devtools/browser/fake');
      setInterval(() => {}, 1000);
    `);
    const failures: number[] = [];
    try {
      const session = await launchChromeWithRetry({
        chromeBin: bin,
        timeoutMs: 2000,
        attempts: 2,
        retryDelayMs: 5,
        onAttemptFailed: (attempt) => failures.push(attempt),
      });
      assert.equal(session.wsUrl, 'ws://127.0.0.1:9222/devtools/browser/fake');
      assert.deepEqual(failures, [1]);
      assert.equal(fs.readFileSync(stateFile, 'utf8'), '2');
      removeProfileDir(session.userDataDir);
      session.proc.kill('SIGKILL');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
      fs.rmSync(stateFile, { force: true });
    }
  });

  it('reports compact retry failure without dbus noise after exhausting attempts', async () => {
    const { dir, bin } = makeFakeChrome(`
      console.error('dbus: Failed to connect to the bus');
      console.error('real browser crash');
      process.exit(2);
    `);
    try {
      await assert.rejects(
        () =>
          launchChromeWithRetry({
            chromeBin: bin,
            timeoutMs: 1000,
            attempts: 2,
            retryDelayMs: 1,
          }),
        (error: unknown) => {
          assert.ok(error instanceof Error);
          assert.match(error.message, /after 2 attempt\(s\)/);
          assert.match(error.message, /real browser crash/);
          assert.doesNotMatch(error.message, /Failed to connect to the bus/);
          return true;
        },
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
