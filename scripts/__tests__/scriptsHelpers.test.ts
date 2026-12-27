import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { PORTFOLIO_REPO_SCAFFOLDS } from '../governanceRepoScaffolds.ts';
import { renderPrincipalBriefHtml } from '../principalBriefTemplate.ts';
import { isPlainRecord, readUnknownJsonFile } from '../upstreamHttp.ts';
import {
  appendRouteAuditFailures,
  argValue,
  numericArg,
} from '../live-origin/verifyLiveOriginEnv.ts';
import {
  isRecord,
  parseCdpMessage,
  parseRouteAuditResult,
  parseTargetWsUrl,
  parseVersionManifest,
} from '../live-origin/verifyLiveOriginParsers.ts';

describe('portfolio delivery & verification script helpers', () => {
  it('parses version manifests, CDP WebSocket targets, and CDP event frames safely', () => {
    assert.equal(isRecord({ a: 1 }), true);
    assert.equal(isRecord([]), false);
    assert.equal(isRecord(null), false);

    assert.deepEqual(parseVersionManifest({ releaseId: 'r1', commitSha: 'abc123' }), {
      releaseId: 'r1',
      commitSha: 'abc123',
    });
    assert.deepEqual(parseVersionManifest('bad'), {});

    assert.equal(parseTargetWsUrl({ webSocketDebuggerUrl: 'ws://127.0.0.1:9222/x' }), 'ws://127.0.0.1:9222/x');
    assert.throws(() => parseTargetWsUrl({}));

    assert.deepEqual(parseRouteAuditResult({ len: 500, overflow: 0, navLinks: 6, svgLeaks: [] }), {
      len: 500,
      overflow: 0,
      navLinks: 6,
      svgLeaks: [],
      htmlEscapes: [],
      stuckOpacity: [],
    });
    assert.equal(parseRouteAuditResult(null), undefined);

    const frame = parseCdpMessage(
      JSON.stringify({
        method: 'Runtime.consoleAPICalled',
        params: { type: 'error', args: [{ value: 'boom' }], response: { status: 404, url: '/x.js' } },
      }),
    );
    assert.equal(frame.consoleType, 'error');
    assert.equal(frame.consoleText, 'boom');
    assert.equal(frame.responseStatus, 404);
  });

  it('parses CLI defaults and records desktop/mobile containment failures', () => {
    assert.equal(argValue('--missing-cli-flag', 'fallback'), 'fallback');
    assert.equal(numericArg('--missing-num-flag', 5, 1), 5);

    const failures: string[] = [];
    appendRouteAuditFailures(failures, 'systems', 'desktop', {
      len: 50,
      overflow: 4,
      navLinks: 6,
      svgLeaks: ['text overflow'],
      htmlEscapes: [],
      stuckOpacity: [],
    });
    appendRouteAuditFailures(failures, 'systems', 'mobile', {
      len: 500,
      overflow: 2,
      navLinks: 6,
      svgLeaks: [],
      htmlEscapes: ['card escaped'],
      stuckOpacity: ['hero stuck'],
    });
    assert.equal(failures.length, 6);
  });

  it('provides upstream JSON helper, Principal Brief HTML template, and repo scaffold contract', async () => {
    assert.equal(isPlainRecord({ ok: true }), true);
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'portfolio-http-test-'));
    try {
      const jsonPath = path.join(tmpDir, 'ok.json');
      await fs.writeFile(jsonPath, '{"name":"ok"}', 'utf8');
      assert.deepEqual(await readUnknownJsonFile(jsonPath), { name: 'ok' });
      assert.equal(await readUnknownJsonFile(path.join(tmpDir, 'missing.json')), null);
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }

    const briefHtml = renderPrincipalBriefHtml();
    assert.ok(briefHtml.includes('Bradley Awodu'));
    assert.ok(briefHtml.includes('Build-Once-SPA-Platform'));

    assert.equal(PORTFOLIO_REPO_SCAFFOLDS.workflows?.buildOnceDelivery?.enabled, true);
    assert.equal(PORTFOLIO_REPO_SCAFFOLDS.workflows?.rfcCompliance?.allFiles, true);
  });
});
